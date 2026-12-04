import { NextResponse } from "next/server";
import { getSignedInTherapist } from "@/libs/requireTherapist";
import ScheduledSession from "@/models/ScheduledSession";
import { clientLabel } from "@/libs/therapistBookings";

export const dynamic = "force-dynamic";

// The therapist's booked sessions (from the last week on), each marked covered by a
// member's paid plan, not covered, or not from Reliefy.
export async function GET() {
  const me = await getSignedInTherapist("_id");
  if (!me) return NextResponse.json({ error: "Please sign in as a therapist." }, { status: 401 });

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const rows = await ScheduledSession.find({ therapist: me._id, status: "booked", startTime: { $gte: since } })
    .sort({ startTime: 1 })
    .limit(100)
    .populate({ path: "user", select: "name email" })
    .lean();

  return NextResponse.json({
    sessions: rows.map((s) => ({
      id: String(s._id),
      startTime: s.startTime,
      // Members show by name (as elsewhere in the dashboard); people from outside Reliefy as Calendly gave them.
      name: s.user ? clientLabel(s.user) : s.name || "Guest",
      coverage: s.counted ? "covered" : s.uncovered === "not_a_member" ? "outside" : "not_covered",
    })),
  });
}
