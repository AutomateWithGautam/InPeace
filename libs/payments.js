// Payment state changes shared by the browser return pages (verify-order,
// subscription-callback) and the Cashfree webhook, so every path applies the
// same rules. Callers must connectMongo() first.
import config from "@/config";
import User from "@/models/User";
import Booking from "@/models/Booking";
import {
  sendOnboardingEmail,
  sendPaymentConfirmationEmail,
  sendTherapistNewBookingEmail,
} from "@/libs/emails";

export const planByName = (name) => config.stripe.plans.find((p) => p.name === name) || null;
export const planByPriceId = (priceId) => config.stripe.plans.find((p) => p.priceId === priceId) || null;

/** Plans that include sessions with a therapist (have a booking). */
export const isTherapyPlan = (plan) => plan?.name === "Starter Care" || plan?.name === "Advanced Care";

/** Plans whose active subscription unlocks the community. */
export const includesCommunity = (plan) => plan?.name === "Community Care" || plan?.name === "Advanced Care";

const displayName = (user) => user.name || user.email.split("@")[0];

export function findUserBySubscription(subId) {
  const id = String(subId);
  return User.findOne({ $or: [{ subscriptionId: id }, { pendingSubscriptionId: id }] });
}

async function notifyBookingPaid(booking, user) {
  const populated = await Booking.findById(booking._id)
    .populate("therapist", "firstName lastName email")
    .lean();
  const t = populated?.therapist;
  const therapistName = t ? `${t.firstName} ${t.lastName}`.trim() : "";

  try {
    await sendPaymentConfirmationEmail(user.email, displayName(user), booking.planName, booking.amount, therapistName);
  } catch (e) {
    console.error("Payment confirmation email failed:", e.message);
  }
  if (t?.email) {
    try {
      await sendTherapistNewBookingEmail(t.email, t.firstName, booking.planName);
    } catch (e) {
      console.error("Therapist booking email failed:", e.message);
    }
  }
}

/**
 * A one-time order (Starter Care) was paid. `order` is Cashfree's order object.
 * Idempotent: safe to call from both the return page and the webhook.
 */
export async function markOrderPaid(order) {
  const orderId = String(order.order_id);
  const booking = await Booking.findOne({ orderId });
  if (!booking || booking.paymentStatus === "paid") return booking;

  // The amount charged must match what the booking was priced at.
  if (Number(order.order_amount) !== Number(booking.amount)) {
    console.error("Order amount mismatch", orderId, order.order_amount, booking.amount);
    return booking;
  }

  booking.status = "paid";
  booking.paymentStatus = "paid";
  await booking.save();

  const user = await User.findById(booking.user);
  if (user) {
    user.planName = booking.planName;
    await user.save();
    await notifyBookingPaid(booking, user);
  }
  return booking;
}

export async function markOrderFailed(orderId) {
  const booking = await Booking.findOne({ orderId: String(orderId) });
  if (booking && booking.paymentStatus === "pending") {
    booking.paymentStatus = "failed";
    booking.status = "cancelled";
    await booking.save();
  }
  return booking;
}

/**
 * Cashfree reports the subscription ACTIVE (mandate authorised).
 * Binds it to the user, grants community access if the plan includes it, and
 * marks the matching booking paid (only a booking this subscription was created for).
 */
export async function activateSubscription(user, subId, planName) {
  const id = String(subId);
  const booking = await Booking.findOne({ orderId: id, user: user._id });
  const plan = planByName(booking?.planName || planName);

  user.subscriptionId = id;
  if (user.pendingSubscriptionId === id) user.pendingSubscriptionId = undefined;
  user.subscriptionStatus = "ACTIVE";
  if (plan) user.planName = plan.name;
  if (includesCommunity(plan)) user.hasAccess = true;
  await user.save();

  if (booking && booking.paymentStatus !== "paid") {
    booking.status = "paid";
    booking.paymentStatus = "paid";
    booking.sessionsResetAt = new Date();
    await booking.save();
    await notifyBookingPaid(booking, user);
  } else if (!booking && includesCommunity(plan) && !user.onboardingEmailSent) {
    try {
      await sendOnboardingEmail(user.email, displayName(user));
      user.onboardingEmailSent = true;
      await user.save();
    } catch (e) {
      console.error("Onboarding email failed:", e.message);
    }
  }
  return { booking, plan };
}

/** Subscription stopped (cancelled, expired, paused, on hold, payment failed). */
export async function deactivateSubscription(user, subId, { failed = false } = {}) {
  const id = String(subId);
  if (user.subscriptionId !== id) return; // an old/other subscription; leave the live one alone

  user.hasAccess = false;
  await user.save();

  const booking = await Booking.findOne({ orderId: id, user: user._id });
  if (booking && booking.status !== "cancelled") {
    if (failed) booking.paymentStatus = "failed";
    booking.status = "cancelled";
    await booking.save();
  }
}
