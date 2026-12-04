import EmailProvider from "next-auth/providers/email";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import config from "@/config";
import clientPromise from "@/libs/mongo";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { sendMagicLinkEmail } from "@/libs/emails";
import { isRateLimited, isOverLimit, clientIp } from "@/libs/rateLimit";

const MAGIC_LINK_MAX_AGE_SECONDS = 60 * 60; // 1 hour

// "Continue with Google". One Google OAuth client serves both: "google" signs in
// clients, "therapist-google" signs in an existing therapist with the same email.
// Both are only enabled once GOOGLE_ID and GOOGLE_SECRET are set.
const googleEnabled = Boolean(process.env.GOOGLE_ID && process.env.GOOGLE_SECRET);
const googleProviders = googleEnabled
  ? [
      GoogleProvider({
        clientId: process.env.GOOGLE_ID,
        clientSecret: process.env.GOOGLE_SECRET,
        // Google has verified the address (checked in signIn below), so it may join the
        // account the same person already made with an email link.
        allowDangerousEmailAccountLinking: true,
      }),
      GoogleProvider({
        id: "therapist-google",
        name: "Google (therapists)",
        clientId: process.env.GOOGLE_ID,
        clientSecret: process.env.GOOGLE_SECRET,
        allowDangerousEmailAccountLinking: true,
      }),
    ]
  : [];

async function findTherapistByEmail(email) {
  if (!email) return null;
  await connectMongo();
  return Therapist.findOne({ email: String(email).toLowerCase() }).select("_id email firstName lastName status emailVerifiedAt").lean();
}

/**
 * Therapist signup doesn't verify the email, so someone could register an account in a
 * real therapist's name with a password of their own. The first Google sign-in proves who
 * owns the address: if it wasn't proven before, the old password stops working and any
 * other sessions are signed out. The therapist can set a password later with "forgot password".
 */
async function claimTherapistEmail(therapist) {
  if (therapist.emailVerifiedAt) return;
  const now = new Date();
  await Therapist.updateOne(
    { _id: therapist._id, emailVerifiedAt: { $exists: false } },
    {
      $set: {
        emailVerifiedAt: now,
        passwordChangedAt: now,
        password: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10),
      },
    }
  );
}

export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    EmailProvider({
      server: {
        host: "smtp.resend.com",
        port: 465,
        auth: {
          user: "resend",
          pass: process.env.RESEND_API_KEY,
        },
      },
      from: config.resend.fromNoReply,
      maxAge: MAGIC_LINK_MAX_AGE_SECONDS,
      // Branded email via the Resend API instead of NextAuth's default template.
      async sendVerificationRequest({ identifier, url }) {
        // Stops anyone using the sign-in form to flood an inbox (and our sending quota).
        await connectMongo();
        if (await isRateLimited(`magic:${String(identifier).toLowerCase()}`, 5, 60 * 60 * 1000)) {
          throw new Error("Too many sign-in emails for this address. Please try again in an hour.");
        }
        await sendMagicLinkEmail({
          to: identifier,
          url,
          expiresInMinutes: MAGIC_LINK_MAX_AGE_SECONDS / 60,
        });
      },
    }),
    CredentialsProvider({
      id: "therapist-credentials",
      name: "Therapist Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = String(credentials.email).trim().toLowerCase();

        await connectMongo();
        // Slow down password guessing. Only wrong passwords count, and per address+IP, so a
        // stranger can't lock a therapist out; a high per-address cap still stops spread-out guessing.
        const window = 15 * 60 * 1000;
        const ip = clientIp(req?.headers);
        const [byIp, blockedHere, blockedEverywhere] = await Promise.all([
          isRateLimited(`login-ip:${ip}`, 30, window),
          isOverLimit(`login-fail:${email}:${ip}`, 10),
          isOverLimit(`login-fail:${email}`, 100),
        ]);
        if (byIp || blockedHere || blockedEverywhere) throw new Error("TooManyAttempts");

        const therapist = await Therapist.findOne({ email });
        const valid = therapist ? await bcrypt.compare(credentials.password, therapist.password) : false;
        if (!valid) {
          await Promise.all([
            isRateLimited(`login-fail:${email}:${ip}`, 10, window),
            isRateLimited(`login-fail:${email}`, 100, window),
          ]);
          return null;
        }

        return {
          id: therapist._id.toString(),
          email: therapist.email,
          name: `${therapist.firstName} ${therapist.lastName}`.trim(),
          role: "therapist",
          status: therapist.status,
        };
      },
    }),
    ...googleProviders,
  ],
  adapter: MongoDBAdapter(clientPromise),
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google" && account?.provider !== "therapist-google") return true;
      // Only Google-verified addresses (prevents taking over someone's account by email).
      if (!profile?.email || profile.email_verified !== true) {
        // Send therapists back to their own sign-in page, members to theirs.
        return account.provider === "therapist-google"
          ? "/therapist-signin?error=GoogleEmailUnverified"
          : "/signin?error=GoogleEmailUnverified";
      }
      if (account.provider === "therapist-google" && !(await findTherapistByEmail(profile.email))) {
        return "/therapist-signin?error=NoTherapistAccount";
      }
      return true;
    },
    async jwt({ token, user, account }) {
      // A therapist signing in with Google gets their therapist identity, not a client one.
      if (user && account?.provider === "therapist-google") {
        const therapist = await findTherapistByEmail(user.email);
        if (therapist) {
          await claimTherapistEmail(therapist);
          token.id = therapist._id.toString();
          token.email = therapist.email;
          token.name = `${therapist.firstName} ${therapist.lastName}`.trim();
          token.role = "therapist";
          token.therapistStatus = therapist.status;
          token.hasAccess = false;
          token.authAt = Date.now();
        }
        return token;
      }
      if (user) {
        token.id = user.id ?? user._id?.toString();
        token.email = user.email;
        token.hasAccess = user.hasAccess ?? false;
        if (user.role) token.role = user.role;
        if (user.role === "therapist") token.authAt = Date.now();
        if (user.status) token.therapistStatus = user.status;
        if (user.name) token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.id,
        email: token.email,
        name: token.name || undefined,
        // Google profile photo, for the avatar in the menu.
        image: token.picture || undefined,
        hasAccess: token.hasAccess ?? false,
        role: token.role || "user",
        therapistStatus: token.therapistStatus || undefined,
        authAt: token.authAt || undefined,
      };
      return session;
    },
  },
  pages: {
    signIn: "/signin",
    // Expired or invalid magic links land back on the sign-in page with ?error=…
    error: "/signin",
  },
  session: { strategy: "jwt" },
  debug: process.env.NODE_ENV === "development",
  theme: {
    brandColor: config.colors.main,
    logo: `https://${config.domainName}/icon.png`,
  },
};
