import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Booking from "@/models/Booking";
// Registers the Therapist schema for populate("therapist") on a cold start.
import Therapist from "@/models/Therapist"; // eslint-disable-line no-unused-vars
// Registers the User schema for populate("user") on a cold start.
import User from "@/models/User"; // eslint-disable-line no-unused-vars
import { canAccessBooking } from "@/libs/bookingAccess";
import { recordBookedSession } from "@/libs/scheduledSessions";

// Fields a client page may read. Never includes the user's contact details or the token hash.
const PUBLIC_FIELDS =
  "therapist planName planType status sessionsTotal sessionsUsed paymentStatus calendlyEventUrl amount currency createdAt accessEndsAt awaitingFirstCharge";

const THERAPIST_FIELDS =
  "firstName lastName photo calendly specialties therapyTypes clientFocus language availability yearsOfExperience bio";

function canSchedule(booking) {
  return (
    booking.paymentStatus === "paid" &&
    booking.status !== "cancelled" &&
    (!booking.accessEndsAt || new Date(booking.accessEndsAt) > new Date()) &&
    (booking.sessionsUsed || 0) < (booking.sessionsTotal || 0)
  );
}

async function loadAuthorized(req, id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { error: NextResponse.json({ error: "Invalid booking ID" }, { status: 400 }) };
  }

  await connectMongo();
  const booking = await Booking.findById(id).select("+accessTokenHash user createdAt").lean();

  // Same response for "doesn't exist" and "not yours" so IDs can't be probed.
  if (!booking || !(await canAccessBooking(req, booking))) {
    return { error: NextResponse.json({ error: "Booking not found" }, { status: 404 }) };
  }
  return { booking };
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const { error } = await loadAuthorized(req, id);
    if (error) return error;

    const booking = await Booking.findById(id)
      .select(`${PUBLIC_FIELDS} user`)
      .populate({ path: "therapist", select: THERAPIST_FIELDS })
      .populate({ path: "user", select: "email name" })
      .lean();

    // The scheduling link is only handed out while there's a paid session to use.
    if (booking.therapist && !canSchedule(booking)) delete booking.therapist.calendly;

    // Only the person who booked gets here (token or their own session). Their email lets
    // the page prefill Calendly and send them a sign-in link to their dashboard.
    const { user, ...rest } = booking;
    return NextResponse.json({ ...rest, email: user?.email || null, name: user?.name || null });
  } catch (error) {
    console.error("Error fetching booking:", error);
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

// The only client-side update is "I scheduled my session in Calendly", which uses one session.
// Payment status, session counts and order IDs are set server-side by the Cashfree routes.
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const { error, booking } = await loadAuthorized(req, id);
    if (error) return error;

    const body = (await req.json().catch(() => null)) ?? {};
    if (body.status !== "session_booked") {
      return NextResponse.json({ error: "Unsupported update" }, { status: 400 });
    }

    const calendlyUri = (v) =>
      typeof v === "string" && /^https:\/\/api\.calendly\.com\/[\w/-]{1,200}$/.test(v) ? v : undefined;
    const calendlyEventUrl = calendlyUri(body.calendlyEventUrl);

    // Counted once per Calendly event, shared with the Calendly webhook (which may have
    // reported this booking already, including when the therapist's Calendly is connected).
    if (calendlyEventUrl) {
      const full = await Booking.findById(booking._id).select("therapist").lean();
      const session = await recordBookedSession({
        therapistId: full?.therapist,
        eventUri: calendlyEventUrl,
        inviteeUri: calendlyUri(body.calendlyInviteeUrl),
        bookingHint: String(booking._id),
        source: "page",
      });
      // Counted (here, or by the webhook against another of this member's bookings) is fine.
      if (!session?.counted) {
        return NextResponse.json({ error: "No paid sessions left on this booking" }, { status: 409 });
      }
      await Booking.updateOne({ _id: booking._id }, { $set: { calendlyEventUrl } });
      const updated = await Booking.findById(booking._id)
        .select(PUBLIC_FIELDS)
        .populate({ path: "therapist", select: "firstName lastName photo calendly specialties" })
        .lean();
      if (updated.therapist && !canSchedule(updated)) delete updated.therapist.calendly;
      return NextResponse.json(updated);
    }

    // Scheduling uses up one session. Atomic: only succeeds while a paid session is left,
    // so one payment can't be turned into several bookings.
    const updated = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        paymentStatus: "paid",
        status: { $ne: "cancelled" },
        // A cancelled plan's sessions can be used until its paid period ends.
        $or: [{ accessEndsAt: null }, { accessEndsAt: { $gt: new Date() } }],
        $expr: { $lt: ["$sessionsUsed", "$sessionsTotal"] },
      },
      { $set: { status: "session_booked", ...(calendlyEventUrl && { calendlyEventUrl }) }, $inc: { sessionsUsed: 1, sessionsBookedTotal: 1 } },
      { new: true, runValidators: true }
    )
      .select(PUBLIC_FIELDS)
      .populate({ path: "therapist", select: "firstName lastName photo calendly specialties" })
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "No paid sessions left on this booking" }, { status: 409 });
    }
    if (updated.therapist && !canSchedule(updated)) delete updated.therapist.calendly;

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
