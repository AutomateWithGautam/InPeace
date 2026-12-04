import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import { cancelSubscription, fetchSubscription } from "@/libs/cashfree";
import User from "@/models/User";
import Booking from "@/models/Booking";

export const dynamic = "force-dynamic";

// Cashfree reports dates in IST without always including an offset.
function parseCashfreeDate(v) {
  if (!v) return null;
  const s = String(v);
  const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s.replace(" ", "T")}+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
}

// A plan whose charge failed or is on hold can still be cancelled, so the mandate stops.
const CANCELLABLE = new Set(["ACTIVE", "PAYMENT_FAILED", "ON_HOLD", "PAUSED", "CUSTOMER_PAUSED"]);

// The member cancels their monthly plan. No further charges; what they've paid for
// (community, remaining sessions) stays available until the next billing date.
export async function DELETE() {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectMongo();
    const user = await User.findById(userId);
    const subId = user?.subscriptionId;
    if (!subId || !CANCELLABLE.has(user.subscriptionStatus)) {
      return NextResponse.json({ error: "You don't have an active monthly plan to cancel." }, { status: 400 });
    }
    const booking = await Booking.findOne({ orderId: String(subId), user: user._id }).select("awaitingFirstCharge").lean();

    // Paid-through date = the next scheduled charge (read before cancelling).
    // If Cashfree can't tell us, stop here rather than cancel and cut off a month
    // the member has already paid for.
    let accessEndsAt = null;
    try {
      const sub = await fetchSubscription(subId);
      accessEndsAt = parseCashfreeDate(sub?.next_schedule_date);
    } catch (e) {
      console.error("Cancel: fetch subscription failed:", e.message);
      return NextResponse.json(
        { error: "We couldn't reach the payment provider. Nothing was changed. Please try again in a minute." },
        { status: 502 }
      );
    }
    const now = new Date();
    // Nothing has been charged on this plan yet (only the ₹1 authorisation), or its last
    // charge failed: there's no paid period to keep, so access ends now.
    const nothingPaid = user.subscriptionStatus !== "ACTIVE" || booking?.awaitingFirstCharge || !user.lastChargedAt;
    if (nothingPaid) accessEndsAt = now;
    const maxEnd = new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000);
    // No date from Cashfree: the last charge covers 30 days. No charge yet (mandate only
    // authorised): nothing has been paid for, so access ends now.
    if (!accessEndsAt && user.lastChargedAt) {
      accessEndsAt = new Date(new Date(user.lastChargedAt).getTime() + 30 * 24 * 60 * 60 * 1000);
    }
    if (!accessEndsAt || accessEndsAt < now) accessEndsAt = now;
    if (accessEndsAt > maxEnd) accessEndsAt = maxEnd;

    // Save the paid-through date BEFORE cancelling: Cashfree's "cancelled" webhook can
    // arrive before we'd otherwise save, and without it would cut access off at once.
    const previous = { status: user.subscriptionStatus, accessEndsAt: user.accessEndsAt };
    user.subscriptionStatus = "CANCELLED";
    user.accessEndsAt = accessEndsAt;
    await user.save();

    try {
      await cancelSubscription(subId);
    } catch (e) {
      console.error("Cancel: Cashfree cancel failed:", e.status, e.message);
      user.subscriptionStatus = previous.status;
      user.accessEndsAt = previous.accessEndsAt;
      await user.save();
      return NextResponse.json(
        { error: "We couldn't cancel with the payment provider. Nothing was changed. Please try again, or email support." },
        { status: 502 }
      );
    }

    if (accessEndsAt <= now) {
      user.hasAccess = false;
      await user.save();
    }

    await Booking.updateOne(
      { orderId: String(subId), user: user._id, status: { $ne: "cancelled" } },
      accessEndsAt <= now ? { $set: { status: "cancelled" } } : { $set: { accessEndsAt } }
    );

    return NextResponse.json({ cancelled: true, accessEndsAt });
  } catch (error) {
    console.error("Cancel subscription error:", error);
    return NextResponse.json({ error: "Failed to cancel" }, { status: 500 });
  }
}
