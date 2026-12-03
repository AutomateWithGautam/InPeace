import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import Booking from "@/models/Booking";
import Therapist from "@/models/Therapist";
import { createBookingToken } from "@/libs/bookingAccess";
import { planByPriceId, isTherapyPlan } from "@/libs/payments";
import { normalizePhone, isValidPhone } from "@/lib/phone";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  try {
    const body = await req.json();
    const { therapistId, priceId, userEmail, userPhone, questionnaireAnswers } = body;

    if (!therapistId || !priceId || !userEmail || !userPhone) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!mongoose.Types.ObjectId.isValid(therapistId)) {
      return NextResponse.json({ error: "Invalid therapist ID" }, { status: 400 });
    }

    // The plan (name, sessions, price) comes only from the priceId — never from the client.
    const plan = planByPriceId(priceId);
    if (!plan || !isTherapyPlan(plan)) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const email = String(userEmail).toLowerCase().trim();
    // Same rule as checkout, so a booking is never created for a number payment will reject.
    const phone = normalizePhone(userPhone);
    if (!EMAIL_RE.test(email) || !isValidPhone(phone)) {
      return NextResponse.json({ error: "Please enter a valid email and phone number" }, { status: 400 });
    }

    await connectMongo();

    const therapist = await Therapist.exists({ _id: therapistId, status: "approved" });
    if (!therapist) {
      return NextResponse.json({ error: "This therapist isn't available" }, { status: 404 });
    }

    // Unauthenticated endpoint: create the user if new, but never overwrite an
    // existing user's details (only fill in what's missing).
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ email, phone, questionnaireAnswers, hasAccess: false });
    } else {
      let changed = false;
      if (!user.phone) { user.phone = phone; changed = true; }
      if (!user.questionnaireAnswers && questionnaireAnswers) { user.questionnaireAnswers = questionnaireAnswers; changed = true; }
      if (changed) await user.save();
    }

    const isStarter = plan.name === "Starter Care";
    const { token, hash } = createBookingToken();

    const booking = await Booking.create({
      accessTokenHash: hash,
      user: user._id,
      therapist: therapistId,
      planName: plan.name,
      planType: isStarter ? "starter" : "advanced",
      status: "pending_payment",
      sessionsTotal: isStarter ? 1 : 3,
      sessionsUsed: 0,
      amount: plan.price,
      currency: plan.currency || "INR",
      paymentStatus: "pending",
    });

    return NextResponse.json({ bookingId: booking._id, bookingToken: token }, { status: 201 });
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
