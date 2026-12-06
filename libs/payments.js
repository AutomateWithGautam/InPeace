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
  const pct = config.payouts?.platformFeePercent ?? 15;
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

/**
 * The member a Cashfree subscription belongs to. Our ids are `sub_<userId>_<time>`, so a
 * checkout that a later retry replaced as "pending" is still found when the member approves
 * it. Callers only pass ids that came from Cashfree (signed webhook, or re-checked status).
 */
export async function findUserBySubscription(subId) {
  const id = String(subId);
  const user = await User.findOne({ $or: [{ subscriptionId: id }, { pendingSubscriptionId: id }] });
  if (user) return user;
  const m = /^sub_([a-f0-9]{24})_\d+$/.exec(id);
  return m ? User.findById(m[1]) : null;
}

/** The booking a subscription was started for, including one a retry re-pointed. */
export function findSubscriptionBooking(subId, userId) {
  const id = String(subId);
  return Booking.findOne({ user: userId, $or: [{ orderId: id }, { subscriptionIds: id }] });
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
 * Idempotent and race-safe: the return page and the webhook often arrive together,
 * so the pending -> paid switch is atomic and only the call that makes it sends emails.
 */
export async function markOrderPaid(order) {
  const orderId = String(order.order_id);
  // A booking checked out twice (double submit, retry) keeps every order id it was given.
  const existing = await Booking.findOne({ $or: [{ orderId }, { orderIds: orderId }] });
  if (!existing || existing.paymentStatus === "paid") return existing;

  // The amount charged must match what the booking was priced at.
  if (Number(order.order_amount) !== Number(existing.amount)) {
    console.error("PAYMENT NEEDS REVIEW: order amount mismatch", orderId, order.order_amount, existing.amount);
    return existing;
  }

  const booking = await Booking.findOneAndUpdate(
    { _id: existing._id, paymentStatus: { $ne: "paid" } },
    { $set: { status: "paid", paymentStatus: "paid", orderId } },
    { new: true }
  );
  if (!booking) return Booking.findById(existing._id); // the other caller got there first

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
  return Booking.findOneAndUpdate(
    { orderId: String(orderId), paymentStatus: "pending" },
    { $set: { paymentStatus: "failed", status: "cancelled" } },
    { new: true }
  );
}

/**
 * A refund went through at Cashfree for a one-time order. If the therapist's share
 * hasn't been paid out yet it's reversed, so it's never paid out for returned money.
 * A full refund also ends the booking, so a refunded session can't still be scheduled.
 * Cashfree retries webhooks, so each refund id is counted once.
 */
export async function markOrderRefunded(orderId, refundAmount, refundId) {
  const key = `order:${String(orderId)}`;
  const rid = refundId ? String(refundId) : null;
  const earning = await Earning.findOne({ key });
  let full = false;
  if (earning) {
    if (rid && (earning.refundIds || []).includes(rid)) return earning; // already counted
    const refunded = round2((earning.refundedAmount || 0) + Number(refundAmount || 0));
    full = refunded >= earning.grossAmount;
    if (earning.status === "due" && full) {
      earning.status = "reversed";
      earning.reversedAt = new Date();
    } else if (earning.status === "paid_out" || !full) {
      // Already paid to the therapist, or a partial refund: needs a manual adjustment.
      console.error("PAYOUT NEEDS REVIEW: refund on", key, "status", earning.status, "refunded", refunded, "of", earning.grossAmount);
    }
    earning.refundedAmount = refunded;
    if (rid) earning.refundIds = [...(earning.refundIds || []), rid];
    await earning.save();
  }

  const booking = await Booking.findOne({ $or: [{ orderId: String(orderId) }, { orderIds: String(orderId) }] });
  if (booking && booking.paymentStatus === "paid" && (full || (!earning && Number(refundAmount) >= booking.amount))) {
    if ((booking.sessionsUsed || 0) > 0) {
      console.error("BOOKING NEEDS REVIEW: full refund on a booking with a session already scheduled", String(booking._id));
    }
    await Booking.updateOne(
      { _id: booking._id },
      { $set: { status: "cancelled", accessEndsAt: new Date(), refundedAt: new Date() } }
    );
  }
  return earning;
}

/** Plan of subscription `id` for this user, from wherever it was recorded. */
function subscriptionPlan(user, id, booking, planName) {
  return planByName(
    booking?.planName ||
      planName ||
      (user.pendingSubscriptionId === id ? user.pendingPlanName : null) ||
      (user.subscriptionId === id ? user.subscriptionPlanName : null)
  );
}

/**
 * Cashfree reports the subscription ACTIVE (mandate authorised), or a charge on it succeeded.
 * Binds it to the user, grants community access if the plan includes it, and marks the
 * booking this subscription was created for as paid.
 * `upfrontAmount`: the first month paid at authorisation (see create-checkout). When it covers
 * the plan's price, all of month 1 unlocks at once and the therapist's share is recorded.
 * Returns { booking, plan, firstActivation }.
 */
export async function activateSubscription(user, subId, planName, { upfrontAmount } = {}) {
  const id = String(subId);
  const isLive = user.subscriptionId === id;
  const isPending = user.pendingSubscriptionId === id;

  // The member cancelled this plan: a late "active" or an in-flight charge must not
  // reopen access (Cashfree won't bill it again, so access would never end).
  if (isLive && user.subscriptionStatus === "CANCELLED") {
    console.error("PAYMENT NEEDS REVIEW: event on a subscription the member cancelled", id);
    return { booking: null, plan: null, firstActivation: false, ignored: true };
  }

  // An old or abandoned checkout going live while the member already has a live plan
  // (a replaced plan still charging, or a second checkout approved late) must not
  // replace that plan. Stop it at Cashfree instead.
  const replacedEarlier = (user.subscriptionsToCancel || []).includes(id);
  const hasOtherLivePlan = Boolean(user.subscriptionId) && !isLive && user.subscriptionStatus === "ACTIVE";
  if (!isLive && !isPending && (replacedEarlier || hasOtherLivePlan)) {
    console.error("Ignoring stray subscription", id, "for user", String(user._id));
    try {
      await cancelSubscription(id);
    } catch (e) {
      console.error("Could not cancel stray subscription (will retry)", id, e.status || "", e.message);
      if (!replacedEarlier) {
        await User.updateOne({ _id: user._id }, { $addToSet: { subscriptionsToCancel: id } });
      }
    }
    await Booking.updateOne(
      { user: user._id, $or: [{ orderId: id }, { subscriptionIds: id }], paymentStatus: "pending" },
      { $set: { paymentStatus: "failed", status: "cancelled" } }
    );
    return { booking: null, plan: null, firstActivation: false, ignored: true };
  }

  let booking = await findSubscriptionBooking(id, user._id);
  // The subscription that actually went live is the one later events and cancels refer to.
  if (booking && booking.orderId !== id) {
    await Booking.updateOne({ _id: booking._id }, { $set: { orderId: id } });
    booking.orderId = id;
  }
  const plan = subscriptionPlan(user, id, booking, planName);

  // Upgrading (Community Care -> Advanced Care): stop the old monthly charge so the
  // member never pays for two plans. Its later "cancelled" webhook is ignored by
  // deactivateSubscription because it's no longer user.subscriptionId.
  const previous = user.subscriptionId && user.subscriptionId !== id && user.subscriptionStatus === "ACTIVE" ? user.subscriptionId : null;
  if (previous) {
    try {
      await cancelSubscription(previous);
    } catch (e) {
      // Retried by retryReplacedCancels() so the member isn't billed for both plans.
      console.error("Could not cancel replaced subscription (will retry)", previous, e.status || "", e.message);
      user.subscriptionsToCancel = [...new Set([...(user.subscriptionsToCancel || []), previous])];
    }
  }

  user.subscriptionId = id;
  if (user.pendingSubscriptionId === id) {
    user.pendingSubscriptionId = undefined;
    user.pendingPlanName = undefined;
  }
  user.subscriptionStatus = "ACTIVE";
  user.accessEndsAt = undefined;
  // Month 1 was paid at authorisation. Older checkouts only authorised ₹1 (refunded).
  const upfront = plan && Number(upfrontAmount) >= plan.price ? Number(upfrontAmount) : null;
  if (upfront) user.lastChargedAt = new Date();
  if (plan) {
    user.planName = plan.name;
    user.subscriptionPlanName = plan.name;
  }
  if (includesCommunity(plan)) user.hasAccess = true;
  await user.save();

  let firstActivation = false;
  if (booking) {
    // First activation: pending -> paid, atomically (callback and webhook race).
    const activated = await Booking.findOneAndUpdate(
      { _id: booking._id, paymentStatus: "pending" },
      {
        $set: {
          status: "paid",
          paymentStatus: "paid",
          sessionsResetAt: new Date(),
          // Paid upfront: the whole month. An older ₹1-authorisation checkout: one session
          // now, the rest after its first real charge.
          ...(booking.planType === "advanced" &&
            (upfront ? { sessionsTotal: 3 } : { sessionsTotal: 1, awaitingFirstCharge: true })),
        },
      },
      { new: true }
    );
    if (activated) {
      booking = activated;
      firstActivation = true;
      await notifyBookingPaid(booking, user);
    } else if (booking.paymentStatus === "failed" || booking.status === "cancelled") {
      // A failed renewal recovered on retry: reopen the booking. sessionsResetAt is left
      // alone so the renewal logic still refills this month's sessions.
      booking = await Booking.findByIdAndUpdate(
        booking._id,
        {
          $set: { paymentStatus: "paid", status: (booking.sessionsUsed || 0) > 0 ? "session_booked" : "paid" },
          $unset: { accessEndsAt: 1 },
        },
        { new: true }
      );
    }
  }
  if (booking && upfront) {
    // The "active" event can arrive before the payment event that carries the amount.
    if (booking.awaitingFirstCharge) {
      booking = await Booking.findByIdAndUpdate(
        booking._id,
        { $set: { sessionsTotal: 3 }, $unset: { awaitingFirstCharge: 1 } },
        { new: true }
      );
    }
    // One fixed key: the status, auth and payment events all describe the same payment.
    await recordEarning({ key: `sub:${id}:upfront`, booking, amount: upfront });
  }
  if (!booking && includesCommunity(plan) && !user.onboardingEmailSent) {
    try {
      await sendOnboardingEmail(user.email, displayName(user));
      user.onboardingEmailSent = true;
      await user.save();
    } catch (e) {
      console.error("Onboarding email failed:", e.message);
    }
  }
  return { booking, plan, firstActivation };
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

/** Retries cancelling replaced subscriptions whose first cancel failed. */
export async function retryReplacedCancels(user) {
  const ids = user?.subscriptionsToCancel || [];
  if (!ids.length) return;
  const left = [];
  for (const id of ids) {
    try {
      await cancelSubscription(id);
    } catch (e) {
      // Already cancelled/expired at Cashfree is fine; anything else is retried next time.
      if (!/cancel|expire|inactive|not.*active/i.test(e.message || "")) left.push(id);
      console.error("Retry cancel of replaced subscription", id, e.status || "", e.message);
    }
  }
  await User.updateOne(
    { _id: user._id },
    left.length ? { $set: { subscriptionsToCancel: left } } : { $unset: { subscriptionsToCancel: 1 } }
  );
}
