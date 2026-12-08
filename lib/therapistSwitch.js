// Shared by the switch page and the server: why a member is moving to another therapist.
export const SWITCH_REASONS = [
  { id: "not_understood", label: "I didn't feel understood" },
  { id: "different_focus", label: "I need someone with a different focus" },
  { id: "scheduling", label: "Their times don't work for me" },
  { id: "language", label: "I'd prefer a different language" },
  { id: "other", label: "Something else" },
];

export const SWITCH_NOTE_MAX = 500;

/**
 * The plan a member can move to another therapist, from their paid bookings (newest first),
 * or null. Advanced Care can switch any time while the plan is live: unused sessions move
 * now, and later months go to the new therapist. Starter Care can switch while its session
 * hasn't been booked yet.
 */
export function pickSwitchableBooking(bookings, now = new Date()) {
  return (
    bookings.find(
      (b) =>
        b.paymentStatus === "paid" &&
        b.status !== "cancelled" &&
        !b.refundedAt &&
        b.therapist &&
        (!b.accessEndsAt || new Date(b.accessEndsAt) > now) &&
        (b.planType === "advanced" || (b.sessionsUsed || 0) < (b.sessionsTotal || 0))
    ) || null
  );
}

const HOUR = 60 * 60 * 1000;

/**
 * How much of `earning` (the latest payment owed to the previous therapist) moves to the new
 * one when `booking` switches: the share of the current period's sessions not used yet.
 * Returns an amount in rupees, 0 when nothing moves.
 */
export function movedAmount(booking, earning, now = new Date()) {
  if (!earning || !(earning.grossAmount > 0)) return 0;
  let share;
  if (booking.planType === "advanced") {
    // Only this month's payment: it's recorded just before the sessions are refilled.
    const received = new Date(earning.receivedAt).getTime();
    if (booking.sessionsResetAt && received < new Date(booking.sessionsResetAt).getTime() - HOUR) return 0;
    if (now.getTime() - received > 40 * 24 * HOUR) return 0;
    const total = booking.sessionsTotal || 3;
    const used = Math.min(booking.sessionsUsed || 0, total);
    share = (total - used) / total;
  } else {
    share = (booking.sessionsUsed || 0) === 0 ? 1 : 0;
  }
  return Math.round(earning.grossAmount * share * 100) / 100;
}
