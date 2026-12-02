import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";

/**
 * Returns the signed-in therapist's id, or null if the caller is not a
 * signed-in therapist.
 */
export async function getTherapistId() {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id || session.user.role !== "therapist") return null;
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return id;
}
