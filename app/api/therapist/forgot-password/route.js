import crypto from "crypto";
import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { sendTherapistPasswordResetEmail } from "@/libs/emails";
import config from "@/config";
import { isRateLimited, clientIp } from "@/libs/rateLimit";

const EXPIRES_MS = 60 * 60 * 1000;
// Don't send another email if one went out in the last 2 minutes.
const RESEND_GAP_MS = 2 * 60 * 1000;

export async function POST(req) {
  try {
    const { email } = (await req.json().catch(() => null)) ?? {};
    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    await connectMongo();
    if (await isRateLimited(`forgot:${clientIp(req.headers)}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many requests. Please try again in an hour." }, { status: 429 });
    }
    const therapist = await Therapist.findOne({ email: email.trim().toLowerCase() }).select(
      "+passwordResetHash +passwordResetExpires firstName email"
    );

    // Same response whether or not the account exists, so emails can't be discovered.
    if (therapist) {
      const recent =
        therapist.passwordResetExpires &&
        therapist.passwordResetExpires.getTime() - EXPIRES_MS > Date.now() - RESEND_GAP_MS;
      if (!recent) {
        const token = crypto.randomBytes(32).toString("hex");
        therapist.passwordResetHash = crypto.createHash("sha256").update(token).digest("hex");
        therapist.passwordResetExpires = new Date(Date.now() + EXPIRES_MS);
        await therapist.save({ validateBeforeSave: false });

        const base = process.env.NODE_ENV === "development" ? "http://localhost:3000" : `https://${config.domainName}`;
        const url = `${base}/reset-password?token=${token}`;
        try {
          await sendTherapistPasswordResetEmail(therapist.email, therapist.firstName, url);
        } catch (e) {
          console.error("[forgot-password] Email failed:", e.message);
          return NextResponse.json({ error: "We couldn't send the email. Please try again in a few minutes." }, { status: 502 });
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[forgot-password] Error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
