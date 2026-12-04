import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import Booking from "@/models/Booking";
import Therapist from "@/models/Therapist";
import { createBookingToken } from "@/libs/bookingAccess";
import { planByPriceId, isTherapyPlan } from "@/libs/payments";
import { normalizePhone, isValidPhone } from "@/lib/phone";
import { getClientUserId } from "@/libs/requireClient";
import { activeSubscriptionPlan, planBlockedReason } from "@/libs/planRules";
import { isEstablishedAccount, SIGN_IN_REQUIRED } from "@/libs/accountCheck";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Intake answers are stored as given, so keep them to a small object of short values.
function cleanAnswers(a) {
  if (!a || typeof a !== "object" || Array.isArray(a)) return undefined;
  const out = {};
  for (const [k, v] of Object.entries(a).slice(0, 40)) {
    if (!/^[\w-]{1,60}$/.test(k) || k.startsWith("$")) continue;
    if (typeof v === "string") out[k] = v.slice(0, 500);
    else if (typeof v === "number" || typeof v === "boolean") out[k] = v;
    else if (Array.isArray(v)) out[k] = v.filter((x) => typeof x === "string").slice(0, 20).map((x) => x.slice(0, 200));
  }
  return Object.keys(out).length ? out : undefined;
}

export async function POST(req) {
  try {
    const body = (await req.json().catch(() => null)) ?? {};
    const { therapistId, priceId } = body;
    const questionnaireAnswers = cleanAnswers(body.questionnaireAnswers);
    let { userEmail, userPhone } = body;

    // Signed-in members always book as themselves (their account email wins).
    const sessionUserId = await getClientUserId();
    let sessionUser = null;
    if (sessionUserId) {
      await connectMongo();
      sessionUser = await User.findById(sessionUserId);
      if (sessionUser) {
        userEmail = sessionUser.email;
        userPhone = userPhone || sessionUser.phone;
      }
    }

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

    const therapist = await Therapist.exists({ _id: therapistId, status: "approved", calendly: { $nin: [null, ""] } });
    if (!therapist) {
      return NextResponse.json({ error: "This therapist isn't available" }, { status: 404 });
    }

    // Guests: a new email gets a new account; an existing member's email needs them to
    // sign in first (see libs/accountCheck.js). Never overwrite an existing user's details.
    let user = sessionUser || (await User.findOne({ email }));
    if (!sessionUser && (await isEstablishedAccount(user))) {
      return NextResponse.json(SIGN_IN_REQUIRED, { status: 409 });
    }
    if (!user) {
      user = await User.create({ email, phone, questionnaireAnswers, hasAccess: false });
    } else {
      let changed = false;
      if (!user.phone) { user.phone = phone; changed = true; }
      if (!user.questionnaireAnswers && questionnaireAnswers) { user.questionnaireAnswers = questionnaireAnswers; changed = true; }
      if (changed) await user.save();
    }

    // One monthly plan per account (see libs/planRules.js).
    const blocked = planBlockedReason(await activeSubscriptionPlan(user), plan.name);
    if (blocked) {
      return NextResponse.json(
        { error: blocked, code: "PLAN_ACTIVE" },
        { status: 409 }
      );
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
