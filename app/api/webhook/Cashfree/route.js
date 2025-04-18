import { NextResponse } from "next/server";
import { headers } from "next/headers";
import crypto from "crypto";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import { getSession } from "next-auth/react"; // Import getSession to update the session

export async function POST(req) {
  await connectMongo();

  const body = await req.json();
  const signature = headers().get("x-cf-signature");

  const { orderId, orderAmount, referenceId, txStatus, paymentMode, txMsg, txTime } = body;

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

  if (signature !== expectedSignature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const user = await User.findById(body.customer_details.customer_id); // Use MongoDB _id

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (txStatus === "SUCCESS") {
      user.hasAccess = true;
      user.paymentDetails = {
        orderId,
        orderAmount,
        referenceId,
        paymentMode,
        txMsg,
        txTime,
      };
      await user.save();

      // Forcefully update the session
      const session = await getSession({ req });
      if (session) {
        session.user.hasAccess = true; // Update the session
        await session.save(); // Save the updated session
      }

      // Return a success response with a redirect URL
      return NextResponse.json({ success: true, redirectUrl: "/dashboard" });
    } else if (txStatus === "FAILED") {
      user.hasAccess = false;
      await user.save();
    }

    return NextResponse.json({});
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}