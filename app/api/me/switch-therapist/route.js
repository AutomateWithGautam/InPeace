import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import { isRateLimited } from "@/libs/rateLimit";
import { findSwitchableBooking, upcomingSession, switchTherapist, SwitchError } from "@/libs/therapistSwitch";

export const dynamic = "force-dynamic";

// What the switch page needs: the plan that would move, and anything blocking it.
export async function GET() {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    await connectMongo();
    const booking = await findSwitchableBooking(userId);
    if (!booking) return NextResponse.json({ eligible: false });
    const upcoming = await upcomingSession(booking);
    const t = booking.therapist;
    return NextResponse.json({
      eligible: true,
      current: { id: String(t._id), name: `${t.firstName} ${t.lastName}`.trim() },
      plan: {
        planName: booking.planName,
        isSubscription: booking.planType === "advanced",
        sessionsLeft: Math.max((booking.sessionsTotal || 0) - (booking.sessionsUsed || 0), 0),
      },
      upcoming: upcoming ? upcoming.startTime : null,
    });
  } catch (e) {
    console.error("Switch check failed:", e.message);
    return NextResponse.json({ error: "Couldn't load your plan. Please try again." }, { status: 500 });
  }
}

export async function POST(req) {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  try {
    await connectMongo();
    if (await isRateLimited(`switch-therapist:${userId}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many tries. Please wait a little and try again." }, { status: 429 });
    }
    const result = await switchTherapist({ userId, therapistId: body.therapistId, reason: body.reason, note: body.note });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    if (e instanceof SwitchError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("Switch failed:", e.message);
    return NextResponse.json({ error: "We couldn't switch your therapist. Please try again." }, { status: 500 });
  }
}
