import { NextResponse } from "next/server";
import axios from "axios";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import Booking from "@/models/Booking";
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

export async function POST(req) {
  const url = new URL(req.url);
  const subId = url.searchParams.get("sub_id");
  const bookingId = url.searchParams.get("bookingId");

  if (!subId) {
    return NextResponse.redirect(
      new URL("/subscription-success?status=error", req.url)
    );
  }

  try {
    await connectMongo();

    const user = await User.findOne({ subscriptionId: subId });
    if (!user) {
      return NextResponse.redirect(
        new URL("/subscription-success?status=error", req.url)
      );
    }

    const cf = getCashfreeConfig();
    const { data: subscription } = await axios.get(
      `${cf.apiUrl}/subscriptions/${subId}`,
      { headers: cf.headers }
    );

    const status = subscription.subscription_status;

    if (status === "ACTIVE" || status === "BANK_APPROVAL_PENDING") {
      user.hasAccess = true;
      user.subscriptionStatus = status;
      await user.save();

      if (bookingId) {
        const booking = await Booking.findByIdAndUpdate(bookingId, {
          $set: { status: "paid", paymentStatus: "paid", orderId: subId },
        }, { new: true }).populate("therapist", "firstName lastName");

        try {
          const therapistName = booking?.therapist
            ? `${booking.therapist.firstName} ${booking.therapist.lastName}`
            : "";
          await sendPaymentConfirmationEmail(
            user.email,
            user.name || user.email.split("@")[0],
            booking?.planName || "Advanced Care",
            booking?.amount,
            therapistName
          );
        } catch (emailErr) {
          console.error("Failed to send payment confirmation email:", emailErr.message);
        }

        return NextResponse.redirect(
          new URL(`/booking-success?bookingId=${bookingId}`, req.url)
        );
      }

      try {
        await sendOnboardingEmail(user.email, user.name || user.email.split("@")[0]);
      } catch (emailErr) {
        console.error("Failed to send onboarding email:", emailErr.message);
      }

      const plan = subscription.plan_name || subscription.subscription_plan_name || "";
      const amount = subscription.subscription_first_charge_amount
        ?? subscription.first_charge_amount
        ?? "";

      const successParams = new URLSearchParams({
        status: "success",
        email: user.email,
        ...(plan && { plan }),
        ...(amount && { amount: String(amount) }),
        sub_id: subId,
      });

      return NextResponse.redirect(
        new URL(`/subscription-success?${successParams.toString()}`, req.url)
      );
    }

    user.subscriptionStatus = status;
    await user.save();

    if (status === "CANCELLED" || status === "EXPIRED" || status === "FAILED") {
      if (bookingId) {
        await Booking.findByIdAndUpdate(bookingId, {
          $set: { paymentStatus: "failed", status: "cancelled" },
        });
      }

      const failParams = new URLSearchParams({
        reason: "cancelled",
        plan: user.planName || "Advanced Care",
        ...(bookingId && { bookingId }),
        ...(subId && { order_id: subId }),
      });

      return NextResponse.redirect(
        new URL(`/payment-failed?${failParams.toString()}`, req.url)
      );
    }

    if (bookingId) {
      return NextResponse.redirect(
        new URL(`/booking-success?bookingId=${bookingId}&status=pending`, req.url)
      );
    }

    return NextResponse.redirect(
      new URL(`/subscription-success?status=pending`, req.url)
    );
  } catch (e) {
    console.error("Subscription callback error:", e.message);

    const failParams = new URLSearchParams({
      reason: "default",
      ...(bookingId && { bookingId }),
      ...(subId && { order_id: subId }),
    });

    return NextResponse.redirect(
      new URL(`/payment-failed?${failParams.toString()}`, req.url)
    );
  }
}

export async function GET(req) {
  return POST(req);
}
