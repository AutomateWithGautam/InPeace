import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";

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
  const approved = await Therapist.exists({ _id: id, status: "approved" });
  return approved ? id : null;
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
  const therapist = await Therapist.findById(id).select("status").lean();
  if (therapist?.status !== "approved") {
    return {
      response: NextResponse.json(
        { error: "Your profile is still under review.", code: "not_approved", status: therapist?.status || null },
        { status: 403 }
      ),
    };
  }
  return { id };
}
