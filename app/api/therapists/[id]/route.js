import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

export async function GET(_req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid therapist ID" },
        { status: 400 }
      );
    }

    await connectMongo();

    const therapist = await Therapist.findOne({
      _id: id,
      status: "approved",
    })
      // Public endpoint: never expose login or contact details.
      .select("-password -email -phone -__v")
      .lean();

    if (!therapist) {
      return NextResponse.json(
        { error: "Therapist not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(therapist);
  } catch (error) {
    console.error("Error fetching therapist:", error);
    return NextResponse.json(
      { error: "Failed to fetch therapist" },
      { status: 500 }
    );
  }
}
