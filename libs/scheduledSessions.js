// Counts sessions booked on a therapist's Calendly against members' paid bookings.
// Two reporters, either can arrive first: our booking page (postMessage → PATCH) and the
// Calendly webhook (bookings made straight from the link too). Both go through here, keyed
// on the Calendly event, so a session is counted exactly once.
import mongoose from "mongoose";
import Booking from "@/models/Booking";
import User from "@/models/User";
import ScheduledSession from "@/models/ScheduledSession";
import { sendUncoveredSessionEmail } from "@/libs/emails";

const isDup = (e) => e?.code === 11000;

/**
 * The other reporter created this session a moment ago and may still be counting it:
 * wait briefly for its outcome so the caller doesn't report "not covered" by mistake.
 */
async function settled(eventUri) {
  for (let i = 0; i < 6; i++) {
    const s = await ScheduledSession.findOne({ eventUri });
    if (!s || s.counted || s.uncovered || Date.now() - s.createdAt.getTime() > 10000) return s;
    await new Promise((r) => setTimeout(r, 400));
  }
  return ScheduledSession.findOne({ eventUri });
}

/** Uses one session on `bookingId` if one is left. Returns the updated booking or null. */
function takeOneSession(bookingId) {
  return Booking.findOneAndUpdate(
    {
      _id: bookingId,
      paymentStatus: "paid",
      status: { $ne: "cancelled" },
      // A cancelled plan's sessions can be used until its paid period ends.
      $or: [{ accessEndsAt: null }, { accessEndsAt: { $gt: new Date() } }],
      $expr: { $lt: ["$sessionsUsed", "$sessionsTotal"] },
    },
    { $set: { status: "session_booked" }, $inc: { sessionsUsed: 1, sessionsBookedTotal: 1 } },
    { new: true }
  );
}

/** Paid bookings with this therapist that could cover a session, oldest first. */
async function candidateBookings({ therapistId, bookingHint, email }) {
  const out = [];
  if (bookingHint && mongoose.Types.ObjectId.isValid(bookingHint)) {
    const b = await Booking.findOne({ _id: bookingHint, therapist: therapistId }).select("_id user").lean();
    if (b) out.push(b);
  }
  let user = null;
  if (email) {
    user = await User.findOne({ email: String(email).toLowerCase() }).select("_id email name").lean();
    if (user) {
      const more = await Booking.find({ user: user._id, therapist: therapistId, paymentStatus: "paid", status: { $ne: "cancelled" } })
        .sort({ createdAt: 1 })
        .select("_id user")
        .lean();
      for (const b of more) if (!out.some((x) => String(x._id) === String(b._id))) out.push(b);
    }
  }
  return { bookings: out, user };
}

/**
 * A session was booked. `bookingHint`: the booking the page (or the link's utm_content)
 * says it's for. Returns the ScheduledSession.
 */
export async function recordBookedSession({ therapistId, eventUri, inviteeUri, email, name, startTime, bookingHint, oldInviteeUri, source }) {
  const existing = await ScheduledSession.findOne({ eventUri });
  if (existing) {
    // Already counted by the other reporter: just fill in what this one knows.
    const fill = {};
    if (inviteeUri && !existing.inviteeUri) fill.inviteeUri = inviteeUri;
    if (email && !existing.email) fill.email = email;
    if (name && !existing.name) fill.name = name;
    if (startTime && !existing.startTime) fill.startTime = startTime;
    if (Object.keys(fill).length) await ScheduledSession.updateOne({ _id: existing._id }, { $set: fill });
    return existing.counted || existing.uncovered ? existing : settled(eventUri);
  }

  // A reschedule moves the old session (and whether it was paid for) to the new time.
  const previous = oldInviteeUri ? await ScheduledSession.findOne({ inviteeUri: oldInviteeUri }) : null;

  let session;
  try {
    session = await ScheduledSession.create({
      therapist: therapistId,
      eventUri,
      inviteeUri,
      email,
      name,
      startTime,
      source,
      ...(previous && { booking: previous.booking, user: previous.user, counted: previous.counted, uncovered: previous.uncovered }),
    });
  } catch (e) {
    if (isDup(e)) return settled(eventUri); // the other reporter won the race
    throw e;
  }

  if (previous) {
    if (previous.status === "booked") await ScheduledSession.updateOne({ _id: previous._id }, { $set: { status: "rescheduled" } });
    return session;
  }

  const { bookings, user } = await candidateBookings({ therapistId, bookingHint, email });
  for (const b of bookings) {
    const updated = await takeOneSession(b._id);
    if (updated) {
      await ScheduledSession.updateOne({ _id: session._id }, { $set: { booking: updated._id, user: updated.user, counted: true } });
      session.booking = updated._id;
      session.counted = true;
      return session;
    }
  }

  // Nothing paid covers it: flag it for the therapist (and tell a member why).
  const reason = bookings.length || user ? "no_paid_session" : "not_a_member";
  await ScheduledSession.updateOne(
    { _id: session._id },
    { $set: { uncovered: reason, ...(user && { user: user._id }), ...(bookings[0] && { booking: bookings[0]._id }) } }
  );
  session.uncovered = reason;
  if (reason === "no_paid_session" && source === "webhook" && email) {
    try {
      await sendUncoveredSessionEmail(email, user?.name || name, startTime);
    } catch (e) {
      console.error("Uncovered session email failed:", e.message);
    }
  }
  return session;
}

/**
 * A booking was cancelled in Calendly. A reschedule (rescheduled: true) keeps the session
 * for the new time; a real cancellation gives the session back to the member's plan.
 */
export async function recordCanceledSession({ eventUri, inviteeUri, rescheduled }) {
  const match = { $or: [...(inviteeUri ? [{ inviteeUri }] : []), ...(eventUri ? [{ eventUri }] : [])] };
  if (!match.$or.length) return null;

  // Only the first report flips it, so a session is never given back twice.
  const session = await ScheduledSession.findOneAndUpdate(
    { ...match, status: "booked" },
    { $set: { status: rescheduled ? "rescheduled" : "canceled" } },
    { new: true }
  );
  if (!session || rescheduled || !session.counted || !session.booking) return session;

  const booking = await Booking.findById(session.booking).select("sessionsUsed sessionsResetAt status");
  // Sessions from a previous billing month were already reset; nothing to give back.
  if (!booking || (booking.sessionsResetAt && session.createdAt < booking.sessionsResetAt)) return session;
  const back = await Booking.findOneAndUpdate(
    { _id: booking._id, sessionsUsed: { $gt: 0 } },
    { $inc: { sessionsUsed: -1, sessionsBookedTotal: -1 } },
    { new: true }
  );
  if (back && back.sessionsUsed === 0 && back.status === "session_booked") {
    await Booking.updateOne({ _id: back._id, status: "session_booked" }, { $set: { status: "paid" } });
  }
  return session;
}
