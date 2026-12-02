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
  recordEarning,
} from "@/libs/payments";

// Reject events older than this so a captured webhook can't be replayed later.
const MAX_EVENT_AGE_MS = 10 * 60 * 1000;
// A renewal only resets the month's sessions if the last reset was at least this long ago
// (the first charge lands ~2 days after signup and must not wipe month 1).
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

    // ── Subscriptions (Community Care, Advanced Care) ──
    const subscriptionId = subIdOf(data);
    if (!subscriptionId) return NextResponse.json({ received: true });

    const user = await findUserBySubscription(subscriptionId);
    if (!user) {
      console.error("Webhook: user not found for subscription", subscriptionId);
      return NextResponse.json({ received: true });
    }

    if (type === "SUBSCRIPTION_STATUS_CHANGED" || type === "SUBSCRIPTION_STATUS_CHANGE") {
      const status =
        data?.subscription_status ||
        data?.subscription_details?.subscription_status ||
        data?.subscription?.subscription_status;
      user.subscriptionStatus = status;
      await user.save();

      if (status === "ACTIVE") {
        await activateSubscription(user, subscriptionId, data?.plan_details?.plan_name);
      } else if (STOPPED.has(status)) {
        await deactivateSubscription(user, subscriptionId);
      }
      return NextResponse.json({ received: true });
    }

    if (type === "SUBSCRIPTION_PAYMENT_SUCCESS") {
      const { booking } = await activateSubscription(user, subscriptionId, data?.plan_details?.plan_name);

      // Each successful monthly charge is money received for the therapist's client.
      if (booking) {
        const paymentId =
          data?.cf_payment_id || data?.payment?.cf_payment_id || data?.payment_id || new Date().toISOString().slice(0, 7);
        const amount = data?.payment_amount ?? data?.payment?.payment_amount ?? booking.amount;
        await recordEarning({ key: `sub:${subscriptionId}:${paymentId}`, booking, amount });
      }

      // New billing month for Advanced Care: refill sessions (not on the first charge).
      if (booking && booking.planType === "advanced") {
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
