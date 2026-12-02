import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import Booking from "@/models/Booking";
import config from "@/config";
import { createBookingToken } from "@/libs/bookingAccess";

export async function POST(req) {
  try {
    const body = await req.json();
    const { therapistId, planName, priceId, userEmail, userPhone, questionnaireAnswers } = body;

    if (!therapistId || !planName || !priceId || !userEmail || !userPhone) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(therapistId)) {
      return NextResponse.json(
        { error: "Invalid therapist ID" },
        { status: 400 }
      );
    }

    const plan = config.stripe.plans.find((p) => p.priceId === priceId);
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const email = String(userEmail).toLowerCase().trim();

    await connectMongo();

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        email,
        phone: userPhone,
        questionnaireAnswers,
        hasAccess: false,
      });
    } else {
      user.phone = userPhone;
      if (questionnaireAnswers) user.questionnaireAnswers = questionnaireAnswers;
    }
    user.planName = planName;
    await user.save();

    const isStarter = planName === "Starter Care";
    const { token, hash } = createBookingToken();

    const booking = await Booking.create({
      accessTokenHash: hash,
      user: user._id,
      therapist: therapistId,
      planName,
      planType: isStarter ? "starter" : "advanced",
      status: "pending_payment",
      sessionsTotal: isStarter ? 1 : 3,
      sessionsUsed: 0,
      amount: plan.price,
      currency: plan.currency || "INR",
      paymentStatus: "pending",
    });

    return NextResponse.json(
      { bookingId: booking._id, bookingToken: token },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
