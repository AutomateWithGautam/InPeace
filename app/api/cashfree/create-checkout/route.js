import { NextResponse } from "next/server";
import axios from "axios";
import config from "@/config";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";

export async function POST(req) {
  const body = await req.json();

  try {
    const { priceId, userInfo, questionnaireAnswers } = body;

    await connectMongo();

    let user = await User.findOne({ email: userInfo.email });

    if (!user) {
      user = new User({
        ...userInfo,
        questionnaireAnswers,
        hasAccess: false,
      });
    }

    await user.save();

    const plan = config.stripe.plans.find((p) => p.priceId === priceId);
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const CASHFREE_ENVIRONMENT = process.env.CASHFREE_ENVIRONMENT || "TEST";
    const isProduction = CASHFREE_ENVIRONMENT === "PRODUCTION";

    const CASHFREE_APP_ID = isProduction
      ? process.env.CASHFREE_APP_ID_PROD
      : process.env.CASHFREE_APP_ID_TEST;

    const CASHFREE_SECRET_KEY = isProduction
      ? process.env.CASHFREE_SECRET_KEY_PROD
      : process.env.CASHFREE_SECRET_KEY_TEST;

    const CASHFREE_API_URL = isProduction
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

    const headers = {
      "Content-Type": "application/json",
      "x-client-id": CASHFREE_APP_ID,
      "x-client-secret": CASHFREE_SECRET_KEY,
    };

    if (plan.isSubscription) {
      const subscriptionId = `sub_${user._id}_${Date.now()}`;

      const subscriptionResponse = await axios.post(
        `${CASHFREE_API_URL}/subscriptions`,
        {
          subscription_id: subscriptionId,
          customer_details: {
            customer_name: userInfo.name || userInfo.email.split("@")[0],
            customer_email: userInfo.email,
            customer_phone: userInfo.phone.replace("+", ""),
          },
          plan_details: {
            plan_name: plan.name,
            plan_type: "PERIODIC",
            plan_currency: "INR",
            plan_amount: plan.price,
            plan_max_amount: plan.price * 12,
            plan_max_cycles: 12,
            plan_intervals: 1,
            plan_interval_type: plan.subscriptionInterval || "MONTH",
          },
          authorization_details: {
            authorization_amount: 1,
            authorization_amount_refund: true,
            payment_methods: ["upi", "card"],
          },
          subscription_meta: {
            return_url: `${process.env.NEXTAUTH_URL}/api/cashfree/subscription-callback?sub_id=${subscriptionId}`,
            notification_channel: ["EMAIL"],
          },
          subscription_expiry_time: new Date(
            Date.now() + 365 * 24 * 60 * 60 * 1000
          ).toISOString(),
          subscription_first_charge_time: new Date(
            Date.now() + 2 * 24 * 60 * 60 * 1000
          ).toISOString(),
        },
        {
          headers: {
            ...headers,
            "x-api-version": "2025-01-01",
          },
        }
      );

      user.subscriptionId = subscriptionId;
      user.planName = plan.name;
      await user.save();

      return NextResponse.json({
        type: "subscription",
        subscriptionSessionId:
          subscriptionResponse.data.subscription_session_id,
      });
    }

    const cashfreeResponse = await axios.post(
      `${CASHFREE_API_URL}/orders`,
      {
        order_id: `order_${Date.now()}`,
        order_amount: plan.price,
        order_currency: "INR",
        order_note: plan.name,
        customer_details: {
          customer_id: user._id.toString(),
          customer_email: userInfo.email,
          customer_phone: userInfo.phone,
        },
        order_meta: {
          return_url: `${process.env.NEXTAUTH_URL}/dashboard?email=${userInfo.email}`,
        },
      },
      {
        headers: {
          ...headers,
          "x-api-version": "2022-01-01",
        },
      }
    );

    user.hasAccess = true;
    user.planName = plan.name;
    await user.save();

    return NextResponse.json({
      type: "one-time",
      url: cashfreeResponse.data.payment_link,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}
