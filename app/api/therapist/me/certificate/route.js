import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import { parseCertificate } from "@/libs/certificate";
import Therapist from "@/models/Therapist";
import TherapistDocument from "@/models/TherapistDocument";

export const dynamic = "force-dynamic";

// A therapist uploads (or replaces) their licence/degree certificate for review.
// Works for pending therapists too, since it's part of applying.
export async function PUT(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id || token.role !== "therapist" || !mongoose.Types.ObjectId.isValid(token.id)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = parseCertificate(body.dataUrl);
  if (parsed.error) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const fileName = String(body.fileName || "certificate").replace(/[^\w.\- ]/g, "").slice(0, 200) || "certificate";

  try {
    await connectMongo();
    const therapist = await Therapist.findById(token.id).select("_id");
    if (!therapist) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await TherapistDocument.findOneAndUpdate(
      { therapist: therapist._id, kind: "licence" },
      { $set: { fileName, mimeType: parsed.mimeType, size: parsed.data.length, data: parsed.data } },
      { upsert: true }
    );

    // A new document means the credential has to be checked again.
    const updated = await Therapist.findByIdAndUpdate(
      therapist._id,
      { $set: { certificateUploadedAt: new Date(), status: "pending", licenseVerifiedAt: null, licenseVerifiedBy: null } },
      { new: true }
    ).select("-password");

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Certificate upload error:", error);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
