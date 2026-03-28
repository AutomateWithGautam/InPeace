import { NextResponse } from "next/server";
import crypto from "crypto";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";

export async function POST(req) {
  await connectMongo();

  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature");
  const timestamp = req.headers.get("x-webhook-timestamp");

  if (!signature || !timestamp) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secret = process.env.CASHFREE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("CASHFREE_WEBHOOK_SECRET is not configured");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = timestamp + rawBody;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64");

  try {
    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
    if (!isValid) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = JSON.parse(rawBody);
    const { txStatus } = body;
    const customerId = body?.customer_details?.customer_id;

    if (!customerId) {
      return NextResponse.json({ error: "Missing customer" }, { status: 400 });
    }

    const user = await User.findById(customerId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (txStatus === "SUCCESS") {
      user.hasAccess = true;
      await user.save();
      return NextResponse.json({ success: true });
    } else if (txStatus === "FAILED") {
      user.hasAccess = false;
      await user.save();
    }

    return NextResponse.json({ received: true });
  } catch (e) {
    console.error("Webhook error:", e.message);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
