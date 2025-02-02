import { NextResponse } from "next/server";
import { headers } from "next/headers";
import crypto from "crypto";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";

export async function POST(req) {
  await connectMongo();

  const body = await req.json();
  const signature = headers().get("x-cf-signature");

  // Extract required fields from the webhook payload
  const { orderId, orderAmount, referenceId, txStatus, paymentMode, txMsg, txTime } = body;

  // Recreate the signature using the payload and your Cashfree Secret Key
  const expectedSignature = crypto
    .createHash("sha256")
    .update(
      orderId +
      orderAmount +
      referenceId +
      txStatus +
      paymentMode +
      txMsg +
      txTime +
      process.env.CASHFREE_SECRET_KEY
    )
    .digest("base64");

  // Verify the signature
  if (signature !== expectedSignature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    // Find the user based on the customer ID or other identifier
    const user = await User.findOne({ _id: body.customerId });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Update user access based on payment status
    if (txStatus === "SUCCESS") {
      // Grant access to the product
      user.hasAccess = true;
      await user.save();
    } else if (txStatus === "FAILED") {
      // Revoke access to the product
      user.hasAccess = false;
      await user.save();
    }

    return NextResponse.json({});
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}