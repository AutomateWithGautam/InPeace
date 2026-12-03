import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { licenceType } from "@/lib/licenceTypes";
import { EMAIL_RE, MIN_PASSWORD, normalizeCalendly, validateBio, validatePhoto } from "@/lib/therapistProfile";
import { isRateLimited, clientIp } from "@/libs/rateLimit";

export async function POST(req) {
  try {
    const body = (await req.json().catch(() => null)) ?? {};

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

    if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < MIN_PASSWORD || password.length > 200) {
      return NextResponse.json({ error: `Password must be at least ${MIN_PASSWORD} characters` }, { status: 400 });
    }
    const cal = normalizeCalendly(calendly);
    const pic = photo ? validatePhoto(photo) : { value: "" };
    const about = validateBio(bio);
    const invalid = cal.error || pic.error || about.error;
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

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
    if (await isRateLimited(`signup:${clientIp(req.headers)}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many sign-ups from this network. Please try again later." }, { status: 429 });
    }

    const existing = await Therapist.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { error: "A therapist with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const therapist = await Therapist.create({
      firstName: String(firstName).trim().slice(0, 80),
      lastName: String(lastName).trim().slice(0, 80),
      email: email.trim().toLowerCase(),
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
      calendly: cal.value || undefined,
      bio: about.value || undefined,
      photo: pic.value || undefined,
    });

    return NextResponse.json(
      { id: therapist._id, message: "Therapist registered successfully" },
      { status: 201 }
    );
  } catch (error) {
    // Two sign-ups with the same email at once: the unique index catches the second.
    if (error?.code === 11000) {
      return NextResponse.json({ error: "A therapist with this email already exists" }, { status: 409 });
    }
    console.error("Therapist registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
