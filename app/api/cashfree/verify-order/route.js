import { NextResponse } from "next/server";
import axios from "axios";
import connectMongo from "@/libs/mongoose";
import { markOrderFailed, markOrderPaid } from "@/libs/payments";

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

// Called by the return pages after a one-time (Starter Care) payment. It only mirrors
// Cashfree's own record of the order, so it is safe without auth. The webhook does
// the same work if the browser never comes back.
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("order_id");

  // Our order IDs look like order_<userId>_<timestamp>.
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
    await connectMongo();

    if (orderStatus === "PAID") {
      await markOrderPaid(order);
    } else if (orderStatus !== "ACTIVE" && orderStatus !== "PENDING") {
      await markOrderFailed(orderId);
    }

    return NextResponse.json({
      status: orderStatus,
      paid: orderStatus === "PAID",
      orderId,
      planName: order.order_note || "",
    });
  } catch (e) {
    if (e.response?.status === 404) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    console.error("Verify order error:", e.response?.status || "", e.message);
    return NextResponse.json({ error: "Failed to verify order" }, { status: 500 });
  }
}
