// Which plans a member can buy, given what they already have.
// Shared by the checkout routes (enforced) and /api/me/plans (shown in the UI).
// Callers must connectMongo() first.
import Booking from "@/models/Booking";
// Registers the Therapist schema for populate("therapist") on a cold start.
import Therapist from "@/models/Therapist"; // eslint-disable-line no-unused-vars

/**
 * The member's live monthly plan ("Advanced Care" or "Community Care"), or null.
 * Read from the subscription's own booking, not user.planName (a Starter purchase
 * changes that). Advanced Care subscriptions have a booking; Community Care doesn't.
 */
export async function activeSubscriptionPlan(user) {
  if (!user?.subscriptionId || user.subscriptionStatus !== "ACTIVE") return null;
  const booking = await Booking.findOne({ orderId: String(user.subscriptionId), user: user._id })
    .select("planName")
    .lean();
  return booking?.planName === "Advanced Care" ? "Advanced Care" : "Community Care";
}

/**
 * Why `planName` can't be bought by someone whose live plan is `current`, or null if it can.
 * - Advanced Care already includes the community, so neither monthly plan can be bought again.
 * - Community Care can't be bought twice; upgrading to Advanced replaces it.
 * - Starter Care (one session) can always be added.
 */
export function planBlockedReason(current, planName) {
  if (current === "Advanced Care" && (planName === "Advanced Care" || planName === "Community Care")) {
    return planName === "Community Care"
      ? "You're on Advanced Care, which already includes the community."
      : "You're already on Advanced Care. Your sessions are on your dashboard.";
  }
  if (current === "Community Care" && planName === "Community Care") {
    return "You're already on Community Care.";
  }
  return null;
}

/** The newest paid booking whose first session hasn't been scheduled yet ("pick your time"). */
export async function unscheduledBooking(userId) {
  const now = new Date();
  return Booking.findOne({
    user: userId,
    paymentStatus: "paid",
    status: "paid", // becomes "session_booked" once a time is picked in Calendly
    $or: [{ accessEndsAt: null }, { accessEndsAt: { $gt: now } }],
    $expr: { $lt: ["$sessionsUsed", "$sessionsTotal"] },
  })
    .sort({ createdAt: -1 })
    .select("_id planName sessionsTotal sessionsUsed therapist")
    .populate({ path: "therapist", select: "firstName lastName" })
    .lean();
}
