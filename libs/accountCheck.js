// Callers must connectMongo() first.
import mongoose from "mongoose";
import Booking from "@/models/Booking";

/**
 * True if this email belongs to a real member: someone who has signed in, linked Google,
 * paid for something, or holds a subscription. A record created by an abandoned guest
 * checkout (never verified, never paid) doesn't count.
 *
 * Guests can't book or pay against a real member's account without signing in as them,
 * so nobody can attach bookings to someone else's account or learn which plan they're on.
 */
export async function isEstablishedAccount(user) {
  if (!user) return false;
  if (user.emailVerified || user.subscriptionId || user.hasAccess) return true;
  const [paid, linked] = await Promise.all([
    Booking.exists({ user: user._id, paymentStatus: "paid" }),
    mongoose.connection.db.collection("accounts").findOne({ userId: user._id }, { projection: { _id: 1 } }),
  ]);
  return Boolean(paid || linked);
}

export const SIGN_IN_REQUIRED = {
  error: "You already have a Reliefy account with this email. Please sign in to continue, so this booking is saved to your account.",
  code: "SIGN_IN_REQUIRED",
};
