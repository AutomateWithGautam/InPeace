import { NextResponse } from "next/server";
import axios from "axios";
import connectMongo from "@/libs/mongoose";
import User from "@/models/User";
import Booking from "@/models/Booking";
import { canAccessBooking } from "@/libs/bookingAccess";
import { planByPriceId, isTherapyPlan } from "@/libs/payments";
import { normalizePhone, isValidPhone } from "@/lib/phone";
import { getClientUserId } from "@/libs/requireClient";
import { activeSubscriptionPlan, planBlockedReason } from "@/libs/planRules";
import { isEstablishedAccount, SIGN_IN_REQUIRED } from "@/libs/accountCheck";

function validateInput(body) {
  const { priceId, userInfo } = body;

  if (!priceId || typeof priceId !== "string") {
    return "Invalid priceId";
  }
  if (!userInfo || typeof userInfo !== "object") {
    return "Missing userInfo";
  }
  if (!userInfo.email || typeof userInfo.email !== "string") {
    return "Invalid email";
  }
  if (!userInfo.phone || typeof userInfo.phone !== "string") {
    return "Invalid phone";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(userInfo.email)) {
    return "Invalid email format";
  }

  if (!isValidPhone(normalizePhone(userInfo.phone))) {
    return "Please check your phone number: it should be 7–15 digits.";
  }

  return null;
}

/** Same day next month(s); a day that doesn't exist (31 Jan + 1) rolls to the month's last day. */
function addMonths(date, n) {
  const d = new Date(date);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return d;
}

export async function POST(req) {
  const body = (await req.json().catch(() => null)) ?? {};

  // Signed-in members always pay as themselves: their account email wins over
  // whatever the form sent, so a plan can't land on a different account by mistake.
  const sessionUserId = await getClientUserId();
  let sessionUser = null;
  if (sessionUserId) {
    await connectMongo();
    sessionUser = await User.findById(sessionUserId);
    if (sessionUser) {
      body.userInfo = {
        ...(body.userInfo || {}),
        email: sessionUser.email,
        phone: body.userInfo?.phone || sessionUser.phone || "",
      };
    }
  }

  const validationError = validateInput(body);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  try {
    const { priceId, userInfo, questionnaireAnswers, bookingId, bookingToken } = body;
    const email = String(userInfo.email).toLowerCase().trim();
    const phone = normalizePhone(userInfo.phone);

    await connectMongo();

    const plan = planByPriceId(priceId);
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    // Therapy plans are always paid through a booking; Community never has one.
    if (isTherapyPlan(plan) !== Boolean(bookingId)) {
      return NextResponse.json({ error: "Please choose a therapist first" }, { status: 400 });
    }

    let booking = null;
    if (bookingId) {
      // Only the browser that created the booking may attach a payment to it,
      // and the booking must be for exactly the plan being paid for.
      booking = /^[a-f0-9]{24}$/i.test(String(bookingId))
        ? await Booking.findById(bookingId).select("+accessTokenHash user planName paymentStatus createdAt").lean()
        : null;
      if (!booking || !(await canAccessBooking(req, booking, bookingToken))) {
        return NextResponse.json({ error: "This booking has expired. Please go back and choose your therapist again." }, { status: 404 });
      }
      if (booking.planName !== plan.name || booking.paymentStatus !== "pending") {
        return NextResponse.json({ error: "This booking was already used. Please go back and choose your therapist again." }, { status: 409 });
      }
    }

    // Unauthenticated: create new users, but never modify an existing user here.
    // Plan and subscription fields are written only once payment is confirmed.
    let user = sessionUser || (await User.findOne({ email }));
    // Guests can't start a payment on an existing member's account. A therapy booking was
    // already checked when it was created (its token proves this browser made it).
    if (!sessionUser && !booking && (await isEstablishedAccount(user))) {
      return NextResponse.json(SIGN_IN_REQUIRED, { status: 409 });
    }
    if (!user) {
      user = await User.create({ email, phone, questionnaireAnswers, hasAccess: false });
    }

    // One monthly plan per account (see libs/planRules.js).
    const blocked = planBlockedReason(await activeSubscriptionPlan(user), plan.name);
    if (blocked) {
      return NextResponse.json(
        { error: blocked, code: "PLAN_ACTIVE" },
        { status: 409 }
      );
    }
    if (booking && String(booking.user) !== String(user._id)) {
      return NextResponse.json({ error: "This booking has expired. Please go back and choose your therapist again." }, { status: 404 });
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
            customer_name: email.split("@")[0],
            customer_email: email,
            customer_phone: phone.replace("+", ""),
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
          // Month 1 is paid upfront: the authorisation charges the full monthly price and
          // keeps it (authorization_amount_refund: false). Recurring charges start a month later.
          authorization_details: {
            authorization_amount: plan.price,
            authorization_amount_refund: false,
            payment_methods: ["upi", "card"],
          },
          subscription_meta: {
            return_url: `${process.env.NEXTAUTH_URL}/api/cashfree/subscription-callback?sub_id=${subscriptionId}${bookingId ? `&bookingId=${bookingId}` : ""}`,
            notification_channel: ["EMAIL"],
          },
          // Upfront month + 12 monthly charges.
          subscription_expiry_time: addMonths(new Date(), 13).toISOString(),
          subscription_first_charge_time: addMonths(new Date(), 1).toISOString(),
        },
        {
          headers: {
            ...headers,
            "x-api-version": "2025-01-01",
          },
        }
      );

      // Bound to the user as their live subscription only once it's ACTIVE.
      await User.updateOne({ _id: user._id }, { $set: { pendingSubscriptionId: subscriptionId, pendingPlanName: plan.name } });

      if (bookingId) {
        await Booking.findByIdAndUpdate(bookingId, {
          $set: { orderId: subscriptionId },
          $addToSet: { subscriptionIds: subscriptionId },
        });
      }

      return NextResponse.json({
        type: "subscription",
        subscriptionSessionId:
          subscriptionResponse.data.subscription_session_id,
      });
    }

    const orderId = `order_${user._id}_${Date.now()}`;

    const cashfreeResponse = await axios.post(
      `${CASHFREE_API_URL}/orders`,
      {
        order_id: orderId,
        order_amount: plan.price,
        order_currency: "INR",
        order_note: plan.name,
        customer_details: {
          customer_id: user._id.toString(),
          customer_email: email,
          customer_phone: phone,
        },
        order_meta: {
          return_url: bookingId
            ? `${process.env.NEXTAUTH_URL}/booking-success?bookingId=${bookingId}&order_id=${orderId}`
            : `${process.env.NEXTAUTH_URL}/dashboard?order_id=${orderId}`,
        },
      },
      {
        headers: {
          ...headers,
          "x-api-version": "2022-01-01",
        },
      }
    );

    if (bookingId) {
      await Booking.findByIdAndUpdate(bookingId, {
        $set: { orderId },
        $addToSet: { orderIds: orderId },
      });
    }

    return NextResponse.json({
      type: "one-time",
      url: cashfreeResponse.data.payment_link,
    });
  } catch (e) {
    // Log what Cashfree actually said (status, code, message); never the request headers.
    const cf = e.response?.data;
    console.error("Checkout error:", e.response?.status || "", cf?.code || "", cf?.message || e.message);
    return NextResponse.json(
      {
        error: cf
          ? "The payment provider couldn't start this payment. Please try again in a minute, or contact support if it keeps happening."
          : "We couldn't start the payment. Please try again.",
      },
      { status: e.response ? 502 : 500 }
    );
  }
}
