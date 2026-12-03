import { NextResponse } from "next/server";
import axios from "axios";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Booking from "@/models/Booking";
import { activateSubscription, findUserBySubscription } from "@/libs/payments";

function getCashfreeConfig() {
  const env = process.env.CASHFREE_ENVIRONMENT || "TEST";
  const isProduction = env === "PRODUCTION";

  return {
    apiUrl: isProduction
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": "2025-01-01",
      "x-client-id": isProduction
        ? process.env.CASHFREE_APP_ID_PROD
        : process.env.CASHFREE_APP_ID_TEST,
      "x-client-secret": isProduction
        ? process.env.CASHFREE_SECRET_KEY_PROD
        : process.env.CASHFREE_SECRET_KEY_TEST,
    },
  };
}

const FAILED_STATUSES = new Set(["CANCELLED", "CUSTOMER_CANCELLED", "EXPIRED", "FAILED", "COMPLETED"]);

// Where Cashfree sends the browser after the subscription mandate step.
// The browser can hit this with any query string, so everything is re-checked
// against Cashfree and against which booking this subscription was created for.
export async function POST(req) {
  const url = new URL(req.url);
  const subId = url.searchParams.get("sub_id");
  const rawBookingId = url.searchParams.get("bookingId");
  const redirect = (path) => NextResponse.redirect(new URL(path, req.url));

  if (!subId || !/^[A-Za-z0-9_-]{1,80}$/.test(subId)) {
    return redirect("/subscription-success?status=error");
  }

  try {
    await connectMongo();

    const user = await findUserBySubscription(subId);
    if (!user) return redirect("/subscription-success?status=error");

    // Only the booking this subscription was created for, owned by this user.
    const booking =
      rawBookingId && mongoose.Types.ObjectId.isValid(rawBookingId)
        ? await Booking.findOne({
            _id: rawBookingId,
            user: user._id,
            $or: [{ orderId: subId }, { subscriptionIds: subId }],
          })
        : null;
    const bookingId = booking ? String(booking._id) : null;

    const cf = getCashfreeConfig();
    const { data: subscription } = await axios.get(
      `${cf.apiUrl}/subscriptions/${encodeURIComponent(subId)}`,
      { headers: cf.headers }
    );
    const status = subscription.subscription_status;
    const planName = subscription.plan_details?.plan_name || subscription.plan_name || "";

    if (status === "ACTIVE") {
      // Month 1 is paid at authorisation when the amount was kept (see create-checkout).
      const auth = subscription.authorization_details;
      const kept = auth?.authorization_amount_refund === false && (!auth.authorization_status || auth.authorization_status === "ACTIVE");
      const { plan, ignored } = await activateSubscription(user, subId, planName, {
        upfrontAmount: kept ? Number(auth.authorization_amount) : null,
      });
      // A replaced or cancelled checkout: it was stopped, not turned on.
      if (ignored) return redirect("/subscription-success?status=error");
      if (bookingId) return redirect(`/booking-success?bookingId=${bookingId}`);

      const params = new URLSearchParams({ status: "success", sub_id: subId });
      if (plan) {
        params.set("plan", plan.name);
        params.set("amount", String(plan.price));
      }
      return redirect(`/subscription-success?${params.toString()}`);
    }

    if (FAILED_STATUSES.has(status)) {
      if (booking && booking.paymentStatus === "pending") {
        booking.paymentStatus = "failed";
        booking.status = "cancelled";
        await booking.save();
      }
      const params = new URLSearchParams({
        reason: "cancelled",
        plan: booking?.planName || planName || "",
        order_id: subId,
        ...(bookingId && { bookingId }),
      });
      return redirect(`/payment-failed?${params.toString()}`);
    }

    // BANK_APPROVAL_PENDING / INITIALIZED: the bank hasn't approved the mandate yet.
    // No access until the webhook reports ACTIVE.
    if (bookingId) return redirect(`/booking-success?bookingId=${bookingId}&status=pending`);
    return redirect("/subscription-success?status=pending");
  } catch (e) {
    console.error("Subscription callback error:", e.message);
    return redirect(`/payment-failed?${new URLSearchParams({ reason: "default", order_id: subId }).toString()}`);
  }
}

export async function GET(req) {
  return POST(req);
}
