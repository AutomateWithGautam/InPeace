import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const specialty = searchParams.get("specialty");
    const language = searchParams.get("language");

    await connectMongo();

    const filter = { status: "approved" };
    if (specialty) filter.specialties = specialty;
    if (language) filter.language = language;

    const therapists = await Therapist.find(filter)
      // Public endpoint: never expose login or contact details.
      .select("-password -email -phone -__v")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(therapists);
  } catch (error) {
    console.error("Error fetching therapists:", error);
    return NextResponse.json(
      { error: "Failed to fetch therapists" },
      { status: 500 }
    );
  }
}
