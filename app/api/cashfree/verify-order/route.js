import { NextResponse } from "next/server";
import axios from "axios";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import Booking from "@/models/Booking";
import config from "@/config";
import { sendOnboardingEmail, sendPaymentConfirmationEmail } from "@/libs/emails";

function getCashfreeConfig() {
  const env = process.env.CASHFREE_ENVIRONMENT || "TEST";
  const isProduction = env === "PRODUCTION";

  return {
    apiUrl: isProduction
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": "2022-01-01",
      "x-client-id": isProduction
        ? process.env.CASHFREE_APP_ID_PROD
        : process.env.CASHFREE_APP_ID_TEST,
      "x-client-secret": isProduction
        ? process.env.CASHFREE_SECRET_KEY_PROD
        : process.env.CASHFREE_SECRET_KEY_TEST,
    },
  };
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("order_id");

  // Our order IDs look like order_<userId>_<timestamp> (or sub_… for subscriptions).
  if (!orderId || !/^[A-Za-z0-9_-]{1,64}$/.test(orderId)) {
    return NextResponse.json({ error: "Missing or invalid order_id" }, { status: 400 });
  }

  try {
    const cf = getCashfreeConfig();
    const { data: order } = await axios.get(
      `${cf.apiUrl}/orders/${encodeURIComponent(orderId)}`,
      { headers: cf.headers }
    );

    const orderStatus = order.order_status;
    const paymentSuccess = orderStatus === "PAID";

    if (paymentSuccess) {
      await connectMongo();

      // Only the Community plan unlocks community access. One-time orders are
      // Starter sessions (subscriptions go through subscription-callback/webhook),
      // so a paid order must not flip hasAccess on its own.
      const plan = config.stripe.plans.find((p) => p.name === order.order_note);
      const customerId = order.customer_details?.customer_id;
      if (customerId && plan?.name === "Community Care") {
        const user = await User.findById(customerId);
        if (user && !user.hasAccess) {
          user.hasAccess = true;
          await user.save();

          try {
            await sendOnboardingEmail(user.email, user.name || user.email.split("@")[0]);
          } catch { /* email failure is non-critical */ }
        }
      }

      const booking = await Booking.findOne({ orderId });
      if (booking && booking.paymentStatus !== "paid") {
        booking.status = "paid";
        booking.paymentStatus = "paid";
        await booking.save();

        const populatedBooking = await Booking.findById(booking._id)
          .populate("therapist", "firstName lastName")
          .lean();

        const user = await User.findById(booking.user);
        if (user) {
          try {
            const therapistName = populatedBooking?.therapist
              ? `${populatedBooking.therapist.firstName} ${populatedBooking.therapist.lastName}`
              : "";
            await sendPaymentConfirmationEmail(
              user.email,
              user.name || user.email.split("@")[0],
              booking.planName,
              booking.amount,
              therapistName
            );
          } catch { /* email failure is non-critical */ }
        }
      }
    } else if (orderStatus === "ACTIVE" || orderStatus === "PENDING") {
      // Still processing — not failed yet
    } else {
      await connectMongo();
      const booking = await Booking.findOne({ orderId });
      if (booking && booking.paymentStatus === "pending") {
        booking.paymentStatus = "failed";
        booking.status = "cancelled";
        await booking.save();
      }
    }

    return NextResponse.json({
      status: orderStatus,
      paid: paymentSuccess,
      orderId,
    });
  } catch (e) {
    console.error("Verify order error:", e.message);
    return NextResponse.json(
      { error: "Failed to verify order" },
      { status: 500 }
    );
  }
}
