import { NextResponse } from "next/server";
import crypto from "crypto";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import Booking from "@/models/Booking";
import { sendPaymentFailureEmail, sendOnboardingEmail, sendRenewalEmail } from "@/libs/emails";

function verifyWebhookSignature(rawBody, timestamp, receivedSignature) {
  const secret = process.env.CASHFREE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("CASHFREE_WEBHOOK_SECRET is not configured");
    return false;
  }

  const payload = timestamp + rawBody;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64");

  return crypto.timingSafeEqual(
    Buffer.from(receivedSignature),
    Buffer.from(expectedSignature)
  );
}

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-webhook-signature");
    const timestamp = req.headers.get("x-webhook-timestamp");

    if (!signature || !timestamp) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!verifyWebhookSignature(rawBody, timestamp, signature)) {
      console.error("Webhook signature verification failed");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    const { type, data } = body;

    console.log("Cashfree webhook received:", type);

    await connectMongo();

    if (type === "SUBSCRIPTION_STATUS_CHANGE") {
      const subscriptionId = data?.subscription?.subscription_id;
      const status = data?.subscription?.subscription_status;

      if (!subscriptionId) {
        return NextResponse.json({ received: true });
      }

      const user = await User.findOne({ subscriptionId: String(subscriptionId) });
      if (!user) {
        console.error("Webhook: user not found for subscription", subscriptionId);
        return NextResponse.json({ received: true });
      }

      user.subscriptionStatus = status;

      if (status === "ACTIVE") {
        user.hasAccess = true;
        await user.save();

        if (!user.onboardingEmailSent) {
          try {
            await sendOnboardingEmail(
              user.email,
              user.name || user.email.split("@")[0]
            );
            user.onboardingEmailSent = true;
            await user.save();
          } catch (emailErr) {
            console.error("Webhook: onboarding email failed:", emailErr.message);
          }
        }
      } else if (
        status === "CANCELLED" ||
        status === "CUSTOMER_CANCELLED" ||
        status === "EXPIRED" ||
        status === "COMPLETED"
      ) {
        user.hasAccess = false;
        await user.save();
      }

      return NextResponse.json({ received: true });
    }

    if (type === "SUBSCRIPTION_PAYMENT_SUCCESS") {
      const subscriptionId = data?.subscription?.subscription_id;
      if (subscriptionId) {
        const user = await User.findOne({ subscriptionId: String(subscriptionId) });
        if (user) {
          user.hasAccess = true;
          user.subscriptionStatus = "ACTIVE";
          await user.save();

          const booking = await Booking.findOne({ orderId: String(subscriptionId) });
          if (booking && booking.planType === "advanced") {
            booking.sessionsUsed = 0;
            booking.sessionsTotal = 3;
            booking.status = "paid";
            booking.paymentStatus = "paid";
            await booking.save();

            try {
              await sendRenewalEmail(
                user.email,
                user.name || user.email.split("@")[0],
                booking.planName,
                booking.amount
              );
            } catch (emailErr) {
              console.error("Webhook: renewal email failed:", emailErr.message);
            }
          }
        }
      }
      return NextResponse.json({ received: true });
    }

    if (type === "SUBSCRIPTION_PAYMENT_FAILURE") {
      const subscriptionId = data?.subscription?.subscription_id;
      if (subscriptionId) {
        const user = await User.findOne({ subscriptionId: String(subscriptionId) });
        if (user) {
          user.hasAccess = false;
          user.subscriptionStatus = "PAYMENT_FAILED";
          await user.save();

          const booking = await Booking.findOne({ orderId: String(subscriptionId) });
          if (booking) {
            booking.paymentStatus = "failed";
            booking.status = "cancelled";
            await booking.save();
          }

          try {
            await sendPaymentFailureEmail(
              user.email,
              user.name || user.email.split("@")[0]
            );
          } catch (emailErr) {
            console.error("Webhook: payment failure email failed:", emailErr.message);
          }
        }
      }
      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ received: true });
  } catch (e) {
    console.error("Webhook error:", e.message);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
