import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

// What anyone may see about a therapist: no contact details and no scheduling link
// (that's only given to paying clients).
export const PUBLIC_THERAPIST_FIELDS =
  "firstName lastName photo bio license yearsOfExperience therapyTypes specialties clientFocus language languageOther country availability licenseType licenseIssuer licenseVerifiedAt";

// Bookable = approved and has a booking link.
export const PUBLIC_FILTER = { status: "approved", calendly: { $nin: [null, ""] } };

// Clients see whether the credential was checked, not who checked it or when.
export const toPublic = ({ licenseVerifiedAt, ...t }) => ({ ...t, licenseVerified: Boolean(licenseVerifiedAt) });

/**
 * For server-rendered pages: plain JSON-safe objects, with the photo as a cacheable URL
 * instead of an inline data URL (keeps pages small and fast).
 */
function forPage(t) {
  const { _id, photo, updatedAt, ...rest } = toPublic(t);
  const id = String(_id);
  return {
    ...rest,
    availability: (rest.availability || []).map(({ day, startTime, endTime }) => ({ day, startTime, endTime })),
    id,
    photoUrl: photo ? `/api/therapists/${id}/photo?v=${new Date(updatedAt || 0).getTime()}` : null,
  };
}

export async function getPublicTherapist(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectMongo();
  const t = await Therapist.findOne({ _id: id, ...PUBLIC_FILTER }).select(`${PUBLIC_THERAPIST_FIELDS} updatedAt`).lean();
  return t ? forPage(t) : null;
}

/** All bookable therapists, optionally only those matching a specialty/language/client focus. */
export async function listPublicTherapists(match = {}) {
  await connectMongo();
  const filter = { ...PUBLIC_FILTER };
  if (match.specialty) filter.specialties = match.specialty;
  if (match.language) filter.language = match.language;
  if (match.clientFocus) filter.clientFocus = match.clientFocus;
  const list = await Therapist.find(filter)
    .select(`${PUBLIC_THERAPIST_FIELDS} updatedAt`)
    .sort({ createdAt: -1 })
    .lean();
  return list.map(forPage);
}

/** Same as listPublicTherapists, but never throws (a page still renders if the DB blips). */
export async function safeListPublicTherapists(match) {
  try {
    return await listPublicTherapists(match);
  } catch (e) {
    console.error("[publicTherapists]", e.message);
    return [];
  }
}
