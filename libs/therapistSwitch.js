// A member moves their plan to another therapist. Callers must connectMongo() first.
//
// What moves: the booking (and with it the sessions left, future scheduling and every later
// monthly payment) now belongs to the new therapist. Notes stay with the therapist who wrote
// them. Money already received for the current period is split by sessions: the previous
// therapist keeps the share for sessions already booked, the new one gets the rest.
import mongoose from "mongoose";
import config from "@/config";
import Booking from "@/models/Booking";
import Earning from "@/models/Earning";
import Therapist from "@/models/Therapist";
import ScheduledSession from "@/models/ScheduledSession";
import { pickSwitchableBooking, movedAmount, SWITCH_REASONS, SWITCH_NOTE_MAX } from "@/lib/therapistSwitch";
import { sendTherapistSwitchedInEmail } from "@/libs/emails";

const round2 = (n) => Math.round(n * 100) / 100;

export class SwitchError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

/** The member's switchable plan, with its therapist, or null. */
export async function findSwitchableBooking(userId) {
  const bookings = await Booking.find({ user: userId, paymentStatus: "paid", status: { $ne: "cancelled" } })
    .sort({ createdAt: -1 })
    .select("therapist planName planType status paymentStatus sessionsTotal sessionsUsed accessEndsAt refundedAt")
    .populate({ path: "therapist", select: "firstName lastName" })
    .lean();
  return pickSwitchableBooking(bookings);
}

/** A session with the current therapist that hasn't happened yet: it must be cancelled first. */
export function upcomingSession(booking) {
  return ScheduledSession.findOne({
    booking: booking._id,
    therapist: booking.therapist._id || booking.therapist,
    status: "booked",
    startTime: { $gt: new Date() },
  })
    .select("startTime")
    .lean();
}

/**
 * The current period's payment, split by unused sessions. Runs once per switch (after the
 * booking was moved atomically), and only touches rows still owed to the previous therapist.
 */
async function moveEarnings(before, toId, switchedAt) {
  const fromId = before.therapist._id || before.therapist;
  const latest = await Earning.findOne({ booking: before._id, therapist: fromId, status: { $ne: "reversed" } })
    .sort({ receivedAt: -1 })
    .lean();
  if (!latest) return; // e.g. Advanced Care still waiting for its first charge

  const moved = movedAmount(before, latest);
  if (!(moved > 0)) return;

  const pct = latest.platformFeePercent ?? config.payouts?.platformFeePercent ?? 15;
  const amounts = (gross) => {
    const platformFee = round2((gross * pct) / 100);
    return { grossAmount: gross, platformFeePercent: pct, platformFee, therapistAmount: round2(gross - platformFee) };
  };
  const newRow = (note) =>
    Earning.create({
      key: `switch:${latest._id}:${switchedAt.getTime()}`,
      therapist: toId,
      booking: before._id,
      user: before.user,
      planName: latest.planName,
      currency: latest.currency || "INR",
      ...amounts(moved),
      note,
    }).catch((e) => {
      if (e?.code !== 11000) throw e;
    });

  const owedFilter = { _id: latest._id, therapist: fromId, status: "due" };
  if (latest.status === "due" && moved >= latest.grossAmount) {
    // Nothing used yet: the whole payment is the new therapist's. Same row, so refunds still find it.
    const res = await Earning.updateOne(owedFilter, {
      $set: { therapist: toId, note: "Moved from the previous therapist after the member switched" },
    });
    if (res.modifiedCount) return;
  } else if (latest.status === "due") {
    const keep = round2(latest.grossAmount - moved);
    const res = await Earning.updateOne(owedFilter, {
      $set: {
        ...amounts(keep),
        originalGrossAmount: latest.originalGrossAmount ?? latest.grossAmount,
        note: "Part moved to the new therapist after the member switched",
      },
    });
    if (res.modifiedCount) {
      await newRow("Unused sessions moved from the previous therapist");
      return;
    }
  }
  // Already paid out to the previous therapist: Reliefy covers the new therapist's share.
  console.error("PAYOUT NEEDS REVIEW: switch after payout on earning", String(latest._id), "moved", moved);
  await newRow("Covered by Reliefy: the previous therapist was already paid for these sessions");
}

/** Moves the member's plan to `therapistId`. Returns { therapistName }. Throws SwitchError. */
export async function switchTherapist({ userId, therapistId, reason, note }) {
  if (!mongoose.Types.ObjectId.isValid(String(therapistId || ""))) throw new SwitchError("Please choose a therapist.");
  if (!SWITCH_REASONS.some((r) => r.id === reason)) throw new SwitchError("Please tell us why you're switching.");
  const cleanNote = String(note || "").trim().slice(0, SWITCH_NOTE_MAX);

  const booking = await findSwitchableBooking(userId);
  if (!booking) throw new SwitchError("You don't have a plan that can be moved right now.", 409);
  const fromId = booking.therapist._id;
  if (String(fromId) === String(therapistId)) throw new SwitchError("That's already your therapist.");

  const to = await Therapist.findOne({ _id: therapistId, status: "approved", calendly: { $nin: [null, ""] } })
    .select("firstName lastName email")
    .lean();
  if (!to) throw new SwitchError("That therapist isn't taking bookings right now. Please choose someone else.", 404);

  const upcoming = await upcomingSession(booking);
  if (upcoming) {
    throw new SwitchError(
      "You still have a session booked with your current therapist. Cancel it from your booking confirmation email first. The session goes back to your plan, and then you can switch.",
      409
    );
  }

  const switchedAt = new Date();
  // Full record (sessions, reset date) as it was, for the payment split.
  const before = await Booking.findOneAndUpdate(
    { _id: booking._id, therapist: fromId, paymentStatus: "paid", status: { $ne: "cancelled" } },
    {
      $set: { therapist: to._id, "sessionNotes.$[unsigned].therapist": fromId },
      $push: { switches: { from: fromId, to: to._id, at: switchedAt, reason, ...(cleanNote && { note: cleanNote }) } },
    },
    { arrayFilters: [{ "unsigned.therapist": { $exists: false } }], new: false }
  ).lean();
  if (!before) throw new SwitchError("Your plan changed while you were switching. Please refresh and try again.", 409);

  try {
    await moveEarnings(before, to._id, switchedAt);
  } catch (e) {
    console.error("PAYOUT NEEDS REVIEW: earnings not moved for switch on booking", String(before._id), e.message);
  }

  if (to.email) {
    try {
      await sendTherapistSwitchedInEmail(to.email, to.firstName, before.planName);
    } catch (e) {
      console.error("Switch email failed:", e.message);
    }
  }
  return { therapistName: `${to.firstName} ${to.lastName}`.trim() };
}
