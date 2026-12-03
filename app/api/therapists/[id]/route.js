import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

const PUBLIC_THERAPIST_FIELDS =
  "firstName lastName photo bio license yearsOfExperience therapyTypes specialties clientFocus language languageOther country availability licenseType licenseIssuer licenseVerifiedAt";

// Clients see whether the credential was checked, not who checked it or when.
const toPublic = ({ licenseVerifiedAt, ...t }) => ({ ...t, licenseVerified: Boolean(licenseVerifiedAt) });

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
      calendly: { $nin: [null, ""] },
    })
      // Public endpoint: allowlist only what the listing/profile pages show. No contact
      // details and no scheduling link (that's only given to paying clients).
      .select(PUBLIC_THERAPIST_FIELDS)
      .lean();

    if (!therapist) {
      return NextResponse.json(
        { error: "Therapist not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(toPublic(therapist));
  } catch (error) {
    console.error("Error fetching therapist:", error);
    return NextResponse.json(
      { error: "Failed to fetch therapist" },
      { status: 500 }
    );
  }
}
