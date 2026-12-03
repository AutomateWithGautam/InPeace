import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { PUBLIC_FILTER, PUBLIC_THERAPIST_FIELDS, toPublic } from "@/libs/publicTherapists";

export const dynamic = "force-dynamic";


export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const specialty = searchParams.get("specialty");
    const language = searchParams.get("language");

    await connectMongo();

    // Only therapists members can actually schedule with (approved and with a booking link).
    const filter = { ...PUBLIC_FILTER };
    if (specialty) filter.specialties = specialty;
    if (language) filter.language = language;

    const therapists = await Therapist.find(filter)
      // Public endpoint: allowlist only what the listing/profile pages show. No contact
      // details and no scheduling link (that's only given to paying clients).
      .select(PUBLIC_THERAPIST_FIELDS)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(therapists.map(toPublic));
  } catch (error) {
    console.error("Error fetching therapists:", error);
    return NextResponse.json(
      { error: "Failed to fetch therapists" },
      { status: 500 }
    );
  }
}
