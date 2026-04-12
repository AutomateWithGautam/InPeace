import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

export async function GET(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id || token.role !== "therapist") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectMongo();
  const therapist = await Therapist.findById(token.id).select("-password");
  if (!therapist) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(therapist);
}

const ALLOWED_FIELDS = [
  "firstName",
  "lastName",
  "phone",
  "country",
  "countryOther",
  "license",
  "yearsOfExperience",
  "therapyTypes",
  "specialties",
  "clientFocus",
  "language",
  "languageOther",
  "availability",
  "calendly",
  "bio",
  "photo",
];

export async function PATCH(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id || token.role !== "therapist") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const updates = await req.json();
  const filtered = {};
  for (const key of ALLOWED_FIELDS) {
    if (updates[key] !== undefined) {
      filtered[key] = updates[key];
    }
  }

  if (Object.keys(filtered).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  await connectMongo();
  const therapist = await Therapist.findByIdAndUpdate(
    token.id,
    { $set: filtered },
    { new: true, runValidators: true }
  ).select("-password");

  if (!therapist) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(therapist);
}
