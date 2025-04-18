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
        hasAccess: false, // Will be updated after payment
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
          "Content-Type": "application/json",
          "x-api-version": "2022-01-01",
          "x-client-id": CASHFREE_APP_ID,
          "x-client-secret": CASHFREE_SECRET_KEY,
        },
      }
    );

    user.hasAccess = true;
    await user.save();
    console.log("✅ User access updated:", user);

    return NextResponse.json({ url: cashfreeResponse.data.payment_link });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}
