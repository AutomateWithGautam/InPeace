import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { parseCertificate } from "@/libs/certificate";
import Therapist from "@/models/Therapist";
import TherapistDocument from "@/models/TherapistDocument";
import { getSignedInTherapist } from "@/libs/requireTherapist";

export const dynamic = "force-dynamic";

// A therapist uploads (or replaces) their licence/degree certificate for review.
// Works for pending therapists too, since it's part of applying.
export async function PUT(req) {
  const therapist = await getSignedInTherapist("_id status");
  if (!therapist) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) ?? {};
  const parsed = parseCertificate(body.dataUrl);
  if (parsed.error) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const fileName = String(body.fileName || "certificate").replace(/[^\w.\- ]/g, "").slice(0, 200) || "certificate";

  try {
    await connectMongo();
    await TherapistDocument.findOneAndUpdate(
      { therapist: therapist._id, kind: "licence" },
      { $set: { fileName, mimeType: parsed.mimeType, size: parsed.data.length, data: parsed.data } },
      { upsert: true }
    );

    // A new document means the credential has to be checked again. An approved therapist
    // stays bookable meanwhile; a rejected one goes back into the review queue.
    const updated = await Therapist.findByIdAndUpdate(
      therapist._id,
      {
        $set: {
          certificateUploadedAt: new Date(),
          licenseVerifiedAt: null,
          licenseVerifiedBy: null,
          ...(therapist.status !== "approved" && { status: "pending" }),
        },
      },
      { new: true }
    ).select("-password -licenseVerifiedBy -passwordChangedAt");

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Certificate upload error:", error);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
