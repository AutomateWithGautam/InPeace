import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 }
      );
    }

    await connectMongo();

    // Always return success to prevent email enumeration.
    // TODO: When you add an email service (e.g. Resend, SendGrid),
    // look up the therapist and send the reset email here.
    const therapist = await Therapist.findOne({ email: email.toLowerCase() });

    if (therapist) {
      // TODO: Generate a secure reset token, save it with an expiry,
      // and send a password reset email to the therapist.
      console.log(`[forgot-password] Reset requested for: ${email}`);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[forgot-password] Error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
