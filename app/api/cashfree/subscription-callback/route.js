import { NextResponse } from "next/server";
import axios from "axios";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import { sendOnboardingEmail } from "@/libs/emails";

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

    return NextResponse.redirect(
      new URL(`/subscription-success?status=pending`, req.url)
    );
  } catch (e) {
    console.error("Subscription callback error:", e.message);
    return NextResponse.redirect(
      new URL("/subscription-success?status=error", req.url)
    );
  }
}

export async function GET(req) {
  return POST(req);
}
