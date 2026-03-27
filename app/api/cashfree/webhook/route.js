import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import { sendPaymentFailureEmail, sendOnboardingEmail } from "@/libs/emails";

export async function POST(req) {
  try {
    const body = await req.json();
    const { type, data } = body;

    console.log("Cashfree webhook received:", type);

    await connectMongo();

    if (type === "SUBSCRIPTION_STATUS_CHANGE") {
      const subscriptionId = data?.subscription?.subscription_id;
      const status = data?.subscription?.subscription_status;

      if (!subscriptionId) {
        return NextResponse.json({ received: true });
      }

      const user = await User.findOne({ subscriptionId });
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
        const user = await User.findOne({ subscriptionId });
        if (user) {
          user.hasAccess = true;
          user.subscriptionStatus = "ACTIVE";
          await user.save();
        }
      }
      return NextResponse.json({ received: true });
    }

    if (type === "SUBSCRIPTION_PAYMENT_FAILURE") {
      const subscriptionId = data?.subscription?.subscription_id;
      if (subscriptionId) {
        const user = await User.findOne({ subscriptionId });
        if (user) {
          user.hasAccess = false;
          user.subscriptionStatus = "PAYMENT_FAILED";
          await user.save();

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
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
