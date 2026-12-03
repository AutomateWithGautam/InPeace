import Booking from "@/models/Booking";
// Registers the Therapist schema for populate("therapist") on a cold start.
import Therapist from "@/models/Therapist"; // eslint-disable-line no-unused-vars
import User from "@/models/User";
import { STARTER_DAYS, TIERS } from "@/lib/companion";
import { dayKey } from "@/lib/moodDay";

const DAY_MS = 86400000;

/**
 * Works out which companion tier a client is on from what they've paid for.
 * Returns { tier, ...TIERS[tier], starterEndsAt?, activeBooking }.
 */
export async function companionTier(userId) {
  const now = new Date();
  const [user, bookings] = await Promise.all([
    User.findById(userId).select("name hasAccess accessEndsAt").lean(),
    Booking.find({ user: userId, paymentStatus: "paid", status: { $ne: "cancelled" } })
      .sort({ createdAt: -1 })
      .populate({ path: "therapist", select: "firstName lastName" })
      .lean(),
  ]);

  const advanced = bookings.find(
    (b) => b.planType === "advanced" && (!b.accessEndsAt || new Date(b.accessEndsAt) > now)
  );
  let tier = null;
  let starterEndsAt = null;

  if (advanced) tier = "advanced";
  else if (user?.hasAccess && (!user.accessEndsAt || new Date(user.accessEndsAt) > now)) tier = "community";
  else {
    // Starter Care: 7 days from the latest session (or from purchase, if no session yet).
    for (const b of bookings.filter((x) => x.planType === "starter")) {
      const lastSession = (b.sessionNotes || []).reduce(
        (m, n) => Math.max(m, new Date(n.sessionDate || n.createdAt).getTime()),
        new Date(b.createdAt).getTime()
      );
      const ends = new Date(lastSession + STARTER_DAYS * DAY_MS);
      if (ends > now && (!starterEndsAt || ends > starterEndsAt)) starterEndsAt = ends;
    }
    tier = starterEndsAt ? "starter" : "free";
  }

  // Only a therapist the member is currently with (not one from an ended plan).
  const withTherapist = advanced || (tier === "starter" ? bookings.find((b) => b.planType === "starter") : null) || null;
  const latestNote = bookings
    .flatMap((b) => b.sessionNotes || [])
    .sort((a, b) => new Date(b.sessionDate || b.createdAt) - new Date(a.sessionDate || a.createdAt))[0];

  return {
    tier,
    ...TIERS[tier],
    starterEndsAt,
    firstName: (user?.name || "").trim().split(/\s+/)[0] || null,
    therapistName: withTherapist?.therapist
      ? `${withTherapist.therapist.firstName} ${withTherapist.therapist.lastName}`.trim()
      : null,
    latestHomework: latestNote?.homework || null,
  };
}

/** Messages used and left for this tier, given the chat document. */
export function usageFor(access, chat) {
  const today = dayKey();
  const used =
    access.period === "total" ? chat?.trialUsed || 0 : chat?.usageDay === today ? chat.usageCount || 0 : 0;
  return { used, limit: access.limit, remaining: Math.max(access.limit - used, 0), period: access.period };
}
