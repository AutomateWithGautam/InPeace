import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import { getAdminEmail } from "@/libs/requireAdmin";
import { sendTherapistReviewEmail } from "@/libs/emails";
import Therapist from "@/models/Therapist";

export const dynamic = "force-dynamic";

// Approve (after checking the register/certificate) or reject with a note for the therapist.
export async function POST(req, { params }) {
  const admin = await getAdminEmail();
  if (!admin) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = (await req.json().catch(() => null)) ?? {};
  const action = body.action;
  const note = String(body.note || "").trim().slice(0, 1000);

  try {
    await connectMongo();
    const therapist = await Therapist.findById(id).select("firstName email license licenseType status certificateUploadedAt");
    if (!therapist) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const wasApproved = therapist.status === "approved";
    if (action === "approve") {
      if (!therapist.licenseType || !therapist.license) {
        return NextResponse.json(
          { error: "This profile has no licence type/number yet. Reject with a note asking them to add it." },
          { status: 400 }
        );
      }
      if (!therapist.certificateUploadedAt) {
        return NextResponse.json(
          { error: "No certificate uploaded yet. Reject with a note asking them to upload it." },
          { status: 400 }
        );
      }
      if (body.checked !== true) {
        return NextResponse.json({ error: "Confirm you've checked the credential first." }, { status: 400 });
      }
      therapist.status = "approved";
      therapist.licenseVerifiedAt = new Date();
      therapist.licenseVerifiedBy = admin;
      therapist.reviewNote = undefined;
    } else if (action === "reject") {
      if (!note) return NextResponse.json({ error: "Tell the therapist what to fix." }, { status: 400 });
      therapist.status = "rejected";
      therapist.licenseVerifiedAt = undefined;
      therapist.licenseVerifiedBy = undefined;
      therapist.reviewNote = note;
    } else {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    await therapist.save();
    console.log(`Therapist ${id} ${therapist.status} by ${admin}`);

    // Re-verifying an already-live therapist doesn't need another "you're approved" email.
    if (!(wasApproved && therapist.status === "approved")) {
      try {
        await sendTherapistReviewEmail(therapist.email, therapist.firstName, {
          approved: therapist.status === "approved",
          revoked: wasApproved && therapist.status === "rejected",
          note,
        });
      } catch (e) {
        console.error("Review email failed:", e.message);
      }
    }

    return NextResponse.json({ status: therapist.status });
  } catch (error) {
    console.error("Admin therapist review error:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
