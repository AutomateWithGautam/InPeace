import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import Booking from "@/models/Booking";
import { licenceType } from "@/lib/licenceTypes";
import { getSignedInTherapist } from "@/libs/requireTherapist";
import { normalizeCalendly, validateBio, validatePhoto } from "@/lib/therapistProfile";

export async function GET() {
  const therapist = await getSignedInTherapist("-password -licenseVerifiedBy");
  if (!therapist) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const json = therapist.toJSON();
  delete json.passwordChangedAt;
  return NextResponse.json(json);
}

const ALLOWED_FIELDS = [
  "firstName",
  "lastName",
  "phone",
  "country",
  "countryOther",
  "license",
  "licenseType",
  "licenseIssuer",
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
  const me = await getSignedInTherapist("_id");
  if (!me) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const token = { id: String(me._id) };

  const updates = (await req.json().catch(() => null)) ?? {};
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
  for (const [key, check] of [["calendly", normalizeCalendly], ["photo", validatePhoto], ["bio", validateBio]]) {
    if (filtered[key] === undefined) continue;
    const r = check(filtered[key]);
    if (r.error) return NextResponse.json({ error: r.error }, { status: 400 });
    filtered[key] = r.value;
  }
  for (const key of ["firstName", "lastName"]) {
    if (filtered[key] !== undefined) {
      filtered[key] = String(filtered[key]).trim().slice(0, 80);
      if (!filtered[key]) return NextResponse.json({ error: "Name can't be empty" }, { status: 400 });
    }
  }

  await connectMongo();

  if (filtered.licenseType !== undefined && !licenceType(filtered.licenseType)) {
    return NextResponse.json({ error: "Choose your type of licence" }, { status: 400 });
  }

  // A changed credential needs to be checked again by the admin.
  const current = await Therapist.findById(token.id).select("license licenseType licenseIssuer status").lean();
  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const changed = (k) =>
    filtered[k] !== undefined && String(filtered[k] ?? "").trim() !== String(current[k] ?? "").trim();
  // Types that need an issuing council (medical, foreign) must have one.
  const type = licenceType(filtered.licenseType ?? current.licenseType);
  const issuer = String(filtered.licenseIssuer ?? current.licenseIssuer ?? "").trim();
  if (type?.issuerLabel && !issuer) {
    return NextResponse.json({ error: `${type.issuerLabel} is required` }, { status: 400 });
  }

  // An approved therapist stays bookable (clients already booked with them) but shows as
  // "needs re-verification" to the admin.
  if (changed("license") || changed("licenseType") || changed("licenseIssuer")) {
    filtered.licenseVerifiedAt = null;
    filtered.licenseVerifiedBy = null;
  }
  // Members who've paid book through this link: it can be changed, not removed, while
  // any of them still has a session left.
  if (filtered.calendly === "" || filtered.calendly === null) {
    const waiting = await Booking.exists({
      therapist: token.id,
      paymentStatus: "paid",
      status: { $ne: "cancelled" },
      $expr: { $lt: ["$sessionsUsed", "$sessionsTotal"] },
    });
    if (waiting) {
      return NextResponse.json(
        { error: "Members with paid sessions book through this link. Replace it with your new Calendly link instead of removing it." },
        { status: 400 }
      );
    }
  }

  // A rejected therapist who updates their profile is resubmitting: back into the queue
  // (the rejection email asks them to update their details).
  if (current.status === "rejected") filtered.status = "pending";

  let therapist;
  try {
    therapist = await Therapist.findByIdAndUpdate(
      token.id,
      { $set: filtered },
      { new: true, runValidators: true }
    ).select("-password -licenseVerifiedBy -passwordChangedAt");
  } catch (e) {
    // Bad input (wrong type, too long, unknown option) rather than a server fault.
    if (e.name === "ValidationError" || e.name === "CastError") {
      return NextResponse.json({ error: "Some of your details aren't in the right format. Please check and try again." }, { status: 400 });
    }
    throw e;
  }

  if (!therapist) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(therapist);
}
