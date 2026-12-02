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

  // The scheduling link is shown to clients as a link/embed: only real Calendly URLs.
  if (filtered.calendly !== undefined && filtered.calendly !== "") {
    const ok = /^https:\/\/(www\.)?calendly\.com\/[A-Za-z0-9._~\-/]+$/.test(String(filtered.calendly).trim());
    if (!ok) {
      return NextResponse.json(
        { error: "Please use your Calendly link, e.g. https://calendly.com/your-name/session" },
        { status: 400 }
      );
    }
    filtered.calendly = String(filtered.calendly).trim();
  }

  await connectMongo();

  // A new licence number needs to be checked again before clients can book.
  const current = await Therapist.findById(token.id).select("license status").lean();
  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (filtered.license !== undefined && String(filtered.license).trim() !== String(current.license || "").trim()) {
    filtered.status = "pending";
  }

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
