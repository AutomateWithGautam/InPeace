import EmailProvider from "next-auth/providers/email";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import bcrypt from "bcryptjs";
import config from "@/config";
import clientPromise from "@/libs/mongo";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { sendMagicLinkEmail } from "@/libs/emails";

const MAGIC_LINK_MAX_AGE_SECONDS = 60 * 60; // 1 hour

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
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        await connectMongo();
        const therapist = await Therapist.findOne({
          email: credentials.email.toLowerCase(),
        });
        if (!therapist) return null;

        const valid = await bcrypt.compare(
          credentials.password,
          therapist.password
        );
        if (!valid) return null;

        return {
          id: therapist._id.toString(),
          email: therapist.email,
          name: `${therapist.firstName} ${therapist.lastName}`.trim(),
          role: "therapist",
          status: therapist.status,
        };
      },
    }),
  ],
  adapter: MongoDBAdapter(clientPromise),
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id ?? user._id?.toString();
        token.email = user.email;
        token.hasAccess = user.hasAccess ?? false;
        if (user.role) token.role = user.role;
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
        hasAccess: token.hasAccess ?? false,
        role: token.role || "user",
        therapistStatus: token.therapistStatus || undefined,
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
    logo: `https://${config.domainName}/logoAndName.png`,
  },
};
