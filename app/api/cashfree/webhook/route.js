import { NextResponse } from "next/server";
import crypto from "crypto";
import connectMongo from "@/libs/mongoose";
import Booking from "@/models/Booking";
import { sendPaymentFailureEmail, sendRenewalEmail } from "@/libs/emails";
import {
  activateSubscription,
  deactivateSubscription,
  findUserBySubscription,
  markOrderFailed,
  markOrderPaid,
  markOrderRefunded,
  recordEarning,
} from "@/libs/payments";
import User from "@/models/User";

// Reject events older than this so a captured webhook can't be replayed later.
const MAX_EVENT_AGE_MS = 10 * 60 * 1000;
// A renewal only resets the month's sessions if the last reset was at least this long ago
// (so a charge that arrives soon after signup or a retry never wipes the current month).
const MIN_RESET_GAP_MS = 20 * 24 * 60 * 60 * 1000;

function verifyWebhookSignature(rawBody, timestamp, receivedSignature) {
  const secret = process.env.CASHFREE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("CASHFREE_WEBHOOK_SECRET is not configured");
    return false;
  }
  const expected = Buffer.from(
    crypto.createHmac("sha256", secret).update(timestamp + rawBody).digest("base64")
  );
  const received = Buffer.from(String(receivedSignature));
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

function isFresh(timestamp) {
  const ms = Number(timestamp) < 1e12 ? Number(timestamp) * 1000 : Number(timestamp);
  return Number.isFinite(ms) && Math.abs(Date.now() - ms) <= MAX_EVENT_AGE_MS;
}

// Cashfree's 2025-01-01 payloads nest subscription fields under data.subscription_details.
const subIdOf = (data) =>
  data?.subscription_id ||
  data?.subscription_details?.subscription_id ||
  data?.subscription?.subscription_id ||
  null;

const STOPPED = new Set([
  "CANCELLED", "CUSTOMER_CANCELLED", "EXPIRED", "COMPLETED", "ON_HOLD", "PAUSED", "CUSTOMER_PAUSED", "LINK_EXPIRED",
]);

/** Month 1 kept at authorisation (authorization_amount_refund false), or null. */
function upfrontFrom(auth) {
  if (!auth || auth.authorization_amount_refund !== false) return null;
  if (auth.authorization_status && auth.authorization_status !== "ACTIVE") return null;
  const amount = Number(auth.authorization_amount);
  return Number.isFinite(amount) && amount >= 10 ? amount : null;
}

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-webhook-signature");
    const timestamp = req.headers.get("x-webhook-timestamp");

    if (!signature || !timestamp || !verifyWebhookSignature(rawBody, timestamp, signature)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isFresh(timestamp)) {
      return NextResponse.json({ error: "Stale event" }, { status: 401 });
    }

    const { type, data } = JSON.parse(rawBody);
    console.log("Cashfree webhook received:", type);
    await connectMongo();

    // ── One-time orders (Starter Care) ── confirms payment even if the user closed the tab.
    if (type === "PAYMENT_SUCCESS_WEBHOOK") {
      const order = data?.order;
      if (order?.order_id && data?.payment?.payment_status === "SUCCESS") {
        await markOrderPaid({
          order_id: order.order_id,
          order_amount: order.order_amount,
        });
      }
      return NextResponse.json({ received: true });
    }
    if (type === "PAYMENT_FAILED_WEBHOOK" || type === "PAYMENT_USER_DROPPED_WEBHOOK") {
      if (data?.order?.order_id) await markOrderFailed(data.order.order_id);
      return NextResponse.json({ received: true });
    }
    // Refund issued from the Cashfree dashboard: don't pay the therapist for returned money.
    if (type === "REFUND_STATUS_WEBHOOK") {
      const refund = data?.refund;
      if (refund?.order_id && refund?.refund_status === "SUCCESS") {
        await markOrderRefunded(refund.order_id, refund.refund_amount, refund.cf_refund_id || refund.refund_id);
      }
      return NextResponse.json({ received: true });
    }

    // ── Subscriptions (Community Care, Advanced Care) ──
    const subscriptionId = subIdOf(data);
    if (!subscriptionId) return NextResponse.json({ received: true });

    const user = await findUserBySubscription(subscriptionId);
    if (!user) {
      console.error("Webhook: user not found for subscription", subscriptionId);
      return NextResponse.json({ received: true });
    }

    const planName = data?.plan_details?.plan_name || data?.subscription_details?.plan_details?.plan_name;
    // Events for a checkout that isn't the member's live subscription (an upgrade that was
    // abandoned or declined) must not touch the live plan's status, access or emails.
    const isLive = user.subscriptionId === subscriptionId;

    if (type === "SUBSCRIPTION_STATUS_CHANGED" || type === "SUBSCRIPTION_STATUS_CHANGE") {
      const status =
        data?.subscription_status ||
        data?.subscription_details?.subscription_status ||
        data?.subscription?.subscription_status;

      if (status === "ACTIVE") {
        await activateSubscription(user, subscriptionId, planName, {
          upfrontAmount: upfrontFrom(data?.authorization_details || data?.subscription_details?.authorization_details),
        });
      } else if (!isLive) {
        if (STOPPED.has(status)) {
          if (user.pendingSubscriptionId === subscriptionId) {
            await User.updateOne({ _id: user._id }, { $unset: { pendingSubscriptionId: 1, pendingPlanName: 1 } });
          }
          // A declined or expired mandate: its booking (if this is still the checkout it's
          // waiting on) is failed, so the member sees "try again" instead of waiting forever.
          await Booking.updateOne(
            { user: user._id, orderId: subscriptionId, paymentStatus: "pending" },
            { $set: { paymentStatus: "failed", status: "cancelled" } }
          );
        }
      } else {
        user.subscriptionStatus = status;
        await user.save();
        if (STOPPED.has(status)) await deactivateSubscription(user, subscriptionId);
      }
      return NextResponse.json({ received: true });
    }

    const authSucceeded = type === "SUBSCRIPTION_AUTH_STATUS" && data?.payment_status === "SUCCESS";
    if (type === "SUBSCRIPTION_PAYMENT_SUCCESS" || authSucceeded) {
      const payment = data?.payment || data;
      const amount = Number(payment?.payment_amount ?? data?.payment_amount);
      const authPayment = authSucceeded || payment?.payment_type === "AUTH" || data?.payment_type === "AUTH";
      // Month 1, paid at authorisation (create-checkout keeps the authorisation amount).
      const upfrontAmount = authPayment && Number.isFinite(amount) && amount >= 10 ? amount : null;
      // An older checkout's ₹1 authorisation (refunded) is not a charge: no earning, no refill.
      const isAuth = (authPayment && !upfrontAmount) || (Number.isFinite(amount) && amount < 10);
      const { booking, ignored } = await activateSubscription(user, subscriptionId, planName, { upfrontAmount });
      if (ignored) {
        // A charge on a cancelled or replaced plan: money arrived but there's no plan to
        // credit. Logged so it can be refunded by hand.
        if (!isAuth) console.error("PAYMENT NEEDS REVIEW: charge on inactive subscription", subscriptionId, amount);
        return NextResponse.json({ received: true });
      }
      // The upfront month is recorded by activateSubscription; recurring charges below.
      if (isAuth || upfrontAmount) return NextResponse.json({ received: true });

      await User.updateOne({ _id: user._id }, { $set: { lastChargedAt: new Date() } });

      // Each successful monthly charge is money received for the therapist's client.
      if (booking) {
        // Without a payment id, key on the day (not the month) so a retry later in the
        // month after a failed charge is still recorded.
        const paymentId =
          payment?.cf_payment_id || data?.cf_payment_id || data?.payment_id || new Date().toISOString().slice(0, 10);
        await recordEarning({
          key: `sub:${subscriptionId}:${paymentId}`,
          booking,
          amount: Number.isFinite(amount) ? amount : booking.amount,
        });
      }

      if (booking && booking.planType === "advanced") {
        // First real charge: unlock the remaining sessions of month 1.
        if (booking.awaitingFirstCharge) {
          await Booking.updateOne(
            { _id: booking._id },
            { $set: { sessionsTotal: 3 }, $unset: { awaitingFirstCharge: 1 } }
          );
          return NextResponse.json({ received: true });
        }
        // New billing month: refill sessions.
        const lastReset = booking.sessionsResetAt ? booking.sessionsResetAt.getTime() : 0;
        if (Date.now() - lastReset >= MIN_RESET_GAP_MS) {
          await Booking.updateOne(
            { _id: booking._id },
            { $set: { sessionsUsed: 0, sessionsTotal: 3, status: "paid", paymentStatus: "paid", sessionsResetAt: new Date() } }
          );
          try {
            await sendRenewalEmail(user.email, user.name || user.email.split("@")[0], booking.planName, booking.amount);
          } catch (e) {
            console.error("Webhook: renewal email failed:", e.message);
          }
        }
      }
      return NextResponse.json({ received: true });
    }

    if (type === "SUBSCRIPTION_PAYMENT_FAILED" || type === "SUBSCRIPTION_PAYMENT_FAILURE") {
      if (!isLive) return NextResponse.json({ received: true }); // e.g. a declined upgrade authorisation
      await deactivateSubscription(user, subscriptionId, { failed: true });
      user.subscriptionStatus = "PAYMENT_FAILED";
      await user.save();
      try {
        await sendPaymentFailureEmail(user.email, user.name || user.email.split("@")[0]);
      } catch (e) {
        console.error("Webhook: payment failure email failed:", e.message);
      }
      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ received: true });
  } catch (e) {
    console.error("Webhook error:", e.message);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
