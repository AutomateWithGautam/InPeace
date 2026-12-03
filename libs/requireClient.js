import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";

/**
 * Returns the signed-in client's user id, or null if the caller is not a
 * signed-in client (therapists are excluded — they have their own dashboard).
 */
export async function getClientUserId() {
  let session = null;
  try {
    session = await getServerSession(authOptions);
  } catch (e) {
    // e.g. auth misconfigured on a preview deploy: treat the caller as signed out
    // rather than failing the request.
    console.error("Session lookup failed:", e.code || e.message);
    return null;
  }
  const id = session?.user?.id;
  if (!id || session.user.role === "therapist") return null;
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return id;
}
