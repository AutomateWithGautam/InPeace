import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

/** False when the password was reset after this session signed in (the session is revoked). */
function sessionStillValid(user, therapist) {
  if (!therapist?.passwordChangedAt) return true;
  return Number(user.authAt || 0) >= new Date(therapist.passwordChangedAt).getTime();
}

/**
 * The signed-in therapist (any status), or null. For pages that pending therapists use
 * too, such as editing the profile or uploading a certificate.
 */
export async function getSignedInTherapist(select = "-password") {
  const session = await getServerSession(authOptions);
  const user = session?.user;
  if (!user?.id || user.role !== "therapist" || !mongoose.Types.ObjectId.isValid(user.id)) return null;
  await connectMongo();
  // An exclusion list ("-password ...") already returns passwordChangedAt; an inclusion
  // list needs it added. MongoDB rejects a projection that mixes the two.
  const fields = /(^|\s)-/.test(select) ? select : `${select} passwordChangedAt`;
  let therapist;
  try {
    therapist = await Therapist.findById(user.id).select(fields);
  } catch (e) {
    console.error("[getSignedInTherapist]", e.message);
    return null;
  }
  if (!therapist || !sessionStillValid(user, therapist)) return null;
  return therapist;
}

/**
 * Returns the signed-in therapist's id, or null unless the caller is a signed-in
 * therapist whose profile is currently approved. Status is read from the database
 * (not the JWT) so a therapist who is rejected later loses access to client data at once.
 */
export async function getTherapistId() {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id || session.user.role !== "therapist") return null;
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  await connectMongo();
  const therapist = await Therapist.findById(id).select("status passwordChangedAt").lean();
  return therapist?.status === "approved" && sessionStillValid(session.user, therapist) ? id : null;
}

/**
 * Like getTherapistId, but returns { id } or { response } with a clear error:
 * 401 when not signed in as a therapist, 403 when the profile isn't approved yet.
 */
export async function requireApprovedTherapist() {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id || session.user.role !== "therapist" || !mongoose.Types.ObjectId.isValid(id)) {
    return { response: NextResponse.json({ error: "Please sign in as a therapist." }, { status: 401 }) };
  }
  await connectMongo();
  const therapist = await Therapist.findById(id).select("status passwordChangedAt").lean();
  if (!therapist || !sessionStillValid(session.user, therapist)) {
    return { response: NextResponse.json({ error: "Please sign in as a therapist." }, { status: 401 }) };
  }
  if (therapist.status !== "approved") {
    return {
      response: NextResponse.json(
        { error: "Your profile is still under review.", code: "not_approved", status: therapist?.status || null },
        { status: 403 }
      ),
    };
  }
  return { id };
}
