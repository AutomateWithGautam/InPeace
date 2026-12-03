import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

const MIN_PASSWORD = 8;

// Sets a new therapist password from a valid, unexpired reset token.
export async function POST(req) {
  try {
    const { token, password } = (await req.json().catch(() => null)) ?? {};
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json({ error: "This reset link isn't valid. Please request a new one." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < MIN_PASSWORD || password.length > 200) {
      return NextResponse.json({ error: `Use at least ${MIN_PASSWORD} characters.` }, { status: 400 });
    }

    await connectMongo();
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    const therapist = await Therapist.findOne({
      passwordResetHash: hash,
      passwordResetExpires: { $gt: new Date() },
    }).select("+passwordResetHash +passwordResetExpires");

    if (!therapist) {
      return NextResponse.json(
        { error: "This reset link has expired or was already used. Please request a new one." },
        { status: 400 }
      );
    }

    therapist.password = await bcrypt.hash(password, 10);
    therapist.passwordResetHash = undefined;
    therapist.passwordResetExpires = undefined;
    // Signs out every existing session (e.g. someone who had the old password).
    therapist.passwordChangedAt = new Date();
    therapist.emailVerifiedAt = therapist.emailVerifiedAt || new Date();
    await therapist.save({ validateBeforeSave: false });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[reset-password] Error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
