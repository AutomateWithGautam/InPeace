import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { licenceType } from "@/lib/licenceTypes";

export async function POST(req) {
  try {
    const body = await req.json();

    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      country,
      countryOther,
      license,
      licenseType,
      licenseIssuer,
      yearsOfExperience,
      therapyTypes,
      specialties,
      clientFocus,
      language,
      languageOther,
      availability: rawAvailability,
      calendly,
      bio,
      photo,
    } = body;

    if (!firstName || !lastName || !email || !password || !phone || !country || !license) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const type = licenceType(licenseType);
    if (!type) {
      return NextResponse.json({ error: "Choose your type of licence" }, { status: 400 });
    }
    if (type.issuerLabel && !String(licenseIssuer || "").trim()) {
      return NextResponse.json({ error: `${type.issuerLabel} is required` }, { status: 400 });
    }

    let availability = [];
    if (Array.isArray(rawAvailability)) {
      availability = rawAvailability
        .filter((s) => s && typeof s === "object" && s.day)
        .map(({ day, startTime, endTime }) => ({ day, startTime, endTime }));
    } else if (typeof rawAvailability === "string") {
      try {
        const parsed = JSON.parse(rawAvailability);
        if (Array.isArray(parsed)) {
          availability = parsed
            .filter((s) => s && typeof s === "object" && s.day)
            .map(({ day, startTime, endTime }) => ({ day, startTime, endTime }));
        }
      } catch { /* not valid JSON, ignore */ }
    }

    await connectMongo();

    const existing = await Therapist.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { error: "A therapist with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const therapist = await Therapist.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      phone,
      country,
      countryOther: countryOther || undefined,
      license: String(license).trim().slice(0, 160),
      licenseType: type.id,
      licenseIssuer: type.issuerLabel ? String(licenseIssuer).trim().slice(0, 160) : undefined,
      yearsOfExperience: yearsOfExperience ?? undefined,
      therapyTypes: therapyTypes || [],
      specialties: specialties || [],
      clientFocus: clientFocus || [],
      language: language || undefined,
      languageOther: languageOther || undefined,
      availability,
      calendly: calendly || undefined,
      bio: bio || undefined,
      photo: typeof photo === "string" && photo.startsWith("data:image/") ? photo : undefined,
    });

    return NextResponse.json(
      { id: therapist._id, message: "Therapist registered successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Therapist registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
