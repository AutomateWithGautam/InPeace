import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getAdminEmail } from "@/libs/requireAdmin";
import Therapist from "@/models/Therapist";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "approved", "rejected"];

// Therapist applications for review, newest first.
export async function GET(req) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const status = new URL(req.url).searchParams.get("status") || "pending";
  if (!STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  try {
    await connectMongo();
    const list = await Therapist.find({ status })
      .sort({ updatedAt: -1 })
      .limit(200)
      .select(
        "firstName lastName email phone country license licenseType licenseIssuer certificateUploadedAt calendly licenseVerifiedAt licenseVerifiedBy reviewNote yearsOfExperience therapyTypes bio createdAt updatedAt status"
      )
      .lean();
    return NextResponse.json({
      therapists: list.map(({ _id, ...t }) => ({ id: String(_id), ...t })),
    });
  } catch (error) {
    console.error("Admin therapists GET error:", error);
    return NextResponse.json({ error: "Failed to load therapists" }, { status: 500 });
  }
}
