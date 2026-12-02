import mongoose from "mongoose";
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
