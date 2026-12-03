// Payment state changes shared by the browser return pages (verify-order,
// subscription-callback) and the Cashfree webhook, so every path applies the
// same rules. Callers must connectMongo() first.
import config from "@/config";
import User from "@/models/User";
import Booking from "@/models/Booking";
// Registers the Therapist schema for populate("therapist") on a cold start.
import Therapist from "@/models/Therapist"; // eslint-disable-line no-unused-vars
import Earning from "@/models/Earning";
import {
  sendOnboardingEmail,
  sendPaymentConfirmationEmail,
  sendTherapistNewBookingEmail,
} from "@/libs/emails";
import { cancelSubscription } from "@/libs/cashfree";

export const planByName = (name) => config.stripe.plans.find((p) => p.name === name) || null;
export const planByPriceId = (priceId) => config.stripe.plans.find((p) => p.priceId === priceId) || null;

/** Plans that include sessions with a therapist (have a booking). */
export const isTherapyPlan = (plan) => plan?.name === "Starter Care" || plan?.name === "Advanced Care";

/** Plans whose active subscription unlocks the community. */
export const includesCommunity = (plan) => plan?.name === "Community Care" || plan?.name === "Advanced Care";

const displayName = (user) => user.name || user.email.split("@")[0];

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Payout ledger entry for money received on a therapy booking: the platform keeps
 * config.payouts.platformFeePercent, the rest is owed to the therapist.
 * Idempotent on `key` — the same payment reported twice is recorded once.
 */
export async function recordEarning({ key, booking, amount }) {
  if (!booking?.therapist || !(Number(amount) > 0)) return null;
  const pct = config.payouts?.platformFeePercent ?? 10;
  const gross = round2(Number(amount));
  const platformFee = round2((gross * pct) / 100);
  try {
    return await Earning.create({
      key,
      therapist: booking.therapist._id || booking.therapist,
      booking: booking._id,
      user: booking.user?._id || booking.user,
      planName: booking.planName,
      currency: booking.currency || "INR",
      grossAmount: gross,
      platformFeePercent: pct,
      platformFee,
      therapistAmount: round2(gross - platformFee),
    });
  } catch (e) {
    if (e?.code === 11000) return null; // already recorded
    throw e;
  }
}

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

  await recordEarning({ key: `order:${orderId}`, booking, amount: order.order_amount });

  const user = await User.findById(booking.user);
  if (user) {
    // A Starter session bought on top of a monthly plan doesn't replace that plan's name.
    if (user.subscriptionStatus !== "ACTIVE") {
      user.planName = booking.planName;
      await user.save();
    }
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

  // Upgrading (Community Care -> Advanced Care): stop the old monthly charge so the
  // member never pays for two plans. Its later "cancelled" webhook is ignored by
  // deactivateSubscription because it's no longer user.subscriptionId.
  const previous = user.subscriptionId && user.subscriptionId !== id && user.subscriptionStatus === "ACTIVE" ? user.subscriptionId : null;
  if (previous) {
    try {
      await cancelSubscription(previous);
    } catch (e) {
      // Not fatal for the new plan, but someone must cancel it by hand in Cashfree.
      console.error("Could not cancel replaced subscription", previous, e.status || "", e.message);
    }
  }

  user.subscriptionId = id;
  if (user.pendingSubscriptionId === id) user.pendingSubscriptionId = undefined;
  user.subscriptionStatus = "ACTIVE";
  user.accessEndsAt = undefined;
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

/**
 * Subscription stopped (cancelled, expired, paused, on hold, payment failed).
 * If the member cancelled themselves, access runs until the end of the period they paid
 * for (user.accessEndsAt) and expireAccessIfDue() switches it off later. Otherwise now.
 */
export async function deactivateSubscription(user, subId, { failed = false } = {}) {
  const id = String(subId);
  if (user.subscriptionId !== id) return; // an old/other subscription; leave the live one alone

  if (!failed && user.accessEndsAt && user.accessEndsAt > new Date()) return;

  user.hasAccess = false;
  user.accessEndsAt = undefined;
  await user.save();

  const booking = await Booking.findOne({ orderId: id, user: user._id });
  if (booking && booking.status !== "cancelled") {
    if (failed) booking.paymentStatus = "failed";
    booking.status = "cancelled";
    await booking.save();
  }
}

/** Ends access for a cancelled subscription once its paid period is over. Returns true if it did. */
export async function expireAccessIfDue(user) {
  if (!user?.accessEndsAt || user.accessEndsAt > new Date()) return false;
  await User.updateOne({ _id: user._id }, { $set: { hasAccess: false }, $unset: { accessEndsAt: 1 } });
  if (user.subscriptionId) {
    await Booking.updateOne(
      { orderId: String(user.subscriptionId), user: user._id, status: { $ne: "cancelled" } },
      { $set: { status: "cancelled" } }
    );
  }
  return true;
}
