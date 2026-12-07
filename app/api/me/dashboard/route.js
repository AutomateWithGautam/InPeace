import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import User from "@/models/User";
import Booking from "@/models/Booking";
// Registers the Therapist schema for populate("therapist") on a cold start.
import Therapist from "@/models/Therapist"; // eslint-disable-line no-unused-vars
import MoodCheckin from "@/models/MoodCheckin";
import DailyRitual from "@/models/DailyRitual";
import Habit from "@/models/Habit";
import CompanionChat from "@/models/CompanionChat";
import { companionTier, usageFor } from "@/libs/companionAccess";
import { serializeHabit } from "@/lib/habits";
import { kindNoteForDay, promptForDay } from "@/lib/dailyRitual";
import { expireAccessIfDue, retryReplacedCancels } from "@/libs/payments";
import { lastNDays } from "@/lib/moodDay";
import { pickSwitchableBooking } from "@/lib/therapistSwitch";

// Plans the member can still cancel (the mandate is live at Cashfree).
const CANCELLABLE = new Set(["ACTIVE", "PAYMENT_FAILED", "ON_HOLD", "PAUSED", "CUSTOMER_PAUSED"]);

export const dynamic = "force-dynamic";

const MOOD_WINDOW_DAYS = 28;

export async function GET() {
  const userId = await getClientUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectMongo();

    const days = lastNDays(MOOD_WINDOW_DAYS);

    // Everything is read in one parallel batch (one round trip to the database).
    // eslint-disable-next-line prefer-const
    let [user, bookings, moods, rituals, habits, companionAccess, companionChat] = await Promise.all([
      User.findById(userId)
        .select("name email phone planName subscriptionPlanName subscriptionId subscriptionStatus hasAccess accessEndsAt shareCheckinsWithTherapist subscriptionsToCancel")
        .lean(),
      Booking.find({ user: userId, paymentStatus: "paid" })
        .sort({ createdAt: -1 })
        .populate({
          path: "therapist",
          select: "firstName lastName photo calendly specialties language",
        })
        .populate({ path: "sessionNotes.therapist", select: "firstName lastName" })
        .lean(),
      MoodCheckin.find({ user: userId, day: { $gte: days[0] } })
        .select("day mood note sleep energy tags")
        .sort({ day: 1 })
        .lean(),
      DailyRitual.find({ user: userId, day: { $gte: days[0] } })
        .select("day breathedAt reflection")
        .lean(),
      Habit.find({ user: userId, archived: false }).sort({ createdAt: 1 }).lean(),
      companionTier(userId),
      CompanionChat.findOne({ user: userId }).select("consentAt usageDay usageCount trialUsed messages").slice("messages", -1).lean(),
    ]);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // A cancelled plan stays on until its paid period ends; switch it off once that's passed.
    // Rare, so re-read only what it changes instead of doing this check before every load.
    // A replaced plan whose cancel failed at upgrade time: try again (rare).
    if (user.subscriptionsToCancel?.length) await retryReplacedCancels(user).catch(() => {});

    if (await expireAccessIfDue(user)) {
      user = { ...user, hasAccess: false, accessEndsAt: undefined };
      companionAccess = await companionTier(userId);
      bookings = await Booking.find({ user: userId, paymentStatus: "paid" })
        .sort({ createdAt: -1 })
        .populate({ path: "therapist", select: "firstName lastName photo calendly specialties language" })
        .populate({ path: "sessionNotes.therapist", select: "firstName lastName" })
        .lean();
    }

    const notes = bookings
      .flatMap((b) =>
        (b.sessionNotes || []).map((n) => ({
          id: String(n._id),
          sessionDate: n.sessionDate || n.createdAt,
          summary: n.summary || "",
          homework: n.homework || "",
          homeworkStatus: n.homeworkStatus || null,
          // The note's author (a switch moves the booking, not the notes).
          therapistName: (() => {
            const t = n.therapist?.firstName ? n.therapist : b.therapist;
            return t ? `${t.firstName} ${t.lastName}`.trim() : null;
          })(),
        }))
      )
      .sort((a, b) => new Date(b.sessionDate) - new Date(a.sessionDate));

    const activeBooking =
      bookings.find(
        (b) =>
          b.status !== "cancelled" &&
          (!b.accessEndsAt || new Date(b.accessEndsAt) > new Date()) &&
          (b.sessionsTotal || 0) - (b.sessionsUsed || 0) > 0
      ) || null;

    const therapist = (activeBooking || bookings[0])?.therapist || null;
    const switchable = pickSwitchableBooking(bookings);

    return NextResponse.json({
      user: {
        name: user.name || null,
        email: user.email,
        phone: user.phone || null,
        planName: user.planName || null,
        shareCheckins: Boolean(user.shareCheckinsWithTherapist),
      },
      subscription:
        user.subscriptionId && (CANCELLABLE.has(user.subscriptionStatus) || user.accessEndsAt)
          ? {
              planName: user.subscriptionPlanName || user.planName || null,
              canCancel: CANCELLABLE.has(user.subscriptionStatus),
              paymentFailed: user.subscriptionStatus !== "ACTIVE" && CANCELLABLE.has(user.subscriptionStatus),
              accessEndsAt: CANCELLABLE.has(user.subscriptionStatus) ? null : user.accessEndsAt || null,
            }
          : null,
      therapist: therapist
        ? {
            id: String(therapist._id),
            name: `${therapist.firstName} ${therapist.lastName}`.trim(),
            photo: therapist.photo || null,
            // Only while a paid session is left to schedule.
            calendly:
              activeBooking && activeBooking.therapist && String(activeBooking.therapist._id) === String(therapist._id)
                ? therapist.calendly || null
                : null,
            specialties: therapist.specialties || [],
            canSwitch: Boolean(switchable && String(switchable.therapist?._id) === String(therapist._id)),
          }
        : null,
      plan: activeBooking
        ? {
            bookingId: String(activeBooking._id),
            // Paid but no time picked yet: the dashboard shows "Pick your session time" first.
            needsScheduling: activeBooking.status === "paid",
            planName: activeBooking.planName,
            sessionsTotal: activeBooking.sessionsTotal || 0,
            sessionsUsed: activeBooking.sessionsUsed || 0,
            isSubscription: activeBooking.planType === "advanced",
            // Advanced Care before its first monthly charge: 1 of 3 sessions unlocked.
            awaitingFirstCharge: Boolean(activeBooking.awaitingFirstCharge),
          }
        : null,
      // Sessions booked across all plans so far (monthly resets don't lower it). Older
      // bookings only have the current month's count.
      sessionsCompleted: bookings.reduce((n, b) => n + Math.max(b.sessionsBookedTotal || 0, b.sessionsUsed || 0), 0),
      notes: notes.slice(0, 5),
      moods: {
        days,
        entries: moods.map((m) => ({
          day: m.day,
          mood: m.mood,
          note: m.note || "",
          sleep: m.sleep || null,
          energy: m.energy || null,
          tags: m.tags || [],
        })),
      },
      habits: habits.map((h) => serializeHabit(h, days[days.length - 1])),
      companion: {
        tier: companionAccess.tier,
        label: companionAccess.label,
        ...usageFor(companionAccess, companionChat),
        started: Boolean(companionChat?.messages?.length),
      },
      ritual: (() => {
        const today = days[days.length - 1];
        const t = rituals.find((r) => r.day === today);
        return {
          today,
          prompt: promptForDay(today),
          kindNote: kindNoteForDay(today),
          breathed: Boolean(t?.breathedAt),
          reflection: t?.reflection || "",
          // Days with any ritual step (the mood check-in days are in moods.entries).
          days: rituals.filter((r) => r.breathedAt || r.reflection).map((r) => r.day),
        };
      })(),
    });
  } catch (error) {
    console.error("Error loading dashboard:", error);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
