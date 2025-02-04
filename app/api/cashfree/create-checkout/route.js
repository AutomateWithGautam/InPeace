import { NextResponse } from "next/server";
import axios from "axios";
import config from "@/config";

export async function POST(req) {
  const body = await req.json();

  try {
    const { priceId, userInfo, questionnaireAnswers, successUrl, cancelUrl } = body;

    // Fetch the plan details from your config
    const plan = config.stripe.plans.find((p) => p.priceId === priceId);
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    // Set Cashfree environment (TEST or PRODUCTION)
    const CASHFREE_ENVIRONMENT = process.env.CASHFREE_ENVIRONMENT || "TEST";
    const isProduction = CASHFREE_ENVIRONMENT === "PRODUCTION";

    // Choose API keys based on environment
    const CASHFREE_APP_ID = isProduction
      ? process.env.CASHFREE_APP_ID_PROD
      : process.env.CASHFREE_APP_ID_TEST;

    const CASHFREE_SECRET_KEY = isProduction
      ? process.env.CASHFREE_SECRET_KEY_PROD
      : process.env.CASHFREE_SECRET_KEY_TEST;

    // Set Cashfree API URL (sandbox for testing, production for live)
    const CASHFREE_API_URL = isProduction
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

    // Create a payment order with Cashfree
    const cashfreeResponse = await axios.post(
      `${CASHFREE_API_URL}/orders`,
      {
        order_id: `order_${Date.now()}`, // Unique order ID
        order_amount: plan.price, // Amount in INR
        order_currency: "INR",
        order_note: plan.name,
        customer_details: {
          customer_id: userInfo.customer_id, // Use as customer ID
          customer_email: userInfo.email,
          customer_phone: userInfo.phone,
        },
        order_meta: {
          return_url: successUrl,
          notify_url: "https://your-webhook-url.com/api/cashfree/webhook", // Webhook for payment status
        },
      },
      {
        headers: {
          "x-client-id": CASHFREE_APP_ID,
          "x-client-secret": CASHFREE_SECRET_KEY,
          "x-api-version": "2022-01-01",
        },
      }
    );

    return NextResponse.json({ url: cashfreeResponse.data.payment_link });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}