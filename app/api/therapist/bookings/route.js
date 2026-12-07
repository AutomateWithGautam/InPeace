import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { requireApprovedTherapist } from "@/libs/requireTherapist";
import Booking from "@/models/Booking";
import { serializeBooking } from "@/libs/therapistBookings";
import MoodCheckin from "@/models/MoodCheckin";
import { lastNDays } from "@/lib/moodDay";
import { summarizeCheckins } from "@/lib/checkinTags";
// Registers the User model so populate("user") works.
import "@/models/User";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApprovedTherapist();
  if (auth.response) return auth.response;
  const therapistId = auth.id;

  try {
    await connectMongo();
    const bookings = await Booking.find({
      therapist: therapistId,
      paymentStatus: "paid",
    })
      .sort({ createdAt: -1 })
      .populate({ path: "user", select: "name email shareCheckinsWithTherapist" })
      .lean();

    // Members who opted in and are still in care with this therapist: a 14-day check-in
    // summary (averages and tags only, never notes). Ended plans don't share any more, and
    // a one-off session stops sharing 45 days after its last activity.
    const RECENT = Date.now() - 45 * 24 * 60 * 60 * 1000;
    const inCare = (b) =>
      b.status !== "cancelled" &&
      (b.planType === "advanced" || new Date(b.updatedAt || b.createdAt).getTime() > RECENT);
    const sharing = [
      ...new Set(
        bookings
          .filter((b) => inCare(b) && b.user?.shareCheckinsWithTherapist)
          .map((b) => String(b.user._id))
      ),
    ];
    const summaries = {};
    if (sharing.length) {
      const from = lastNDays(14)[0];
      const entries = await MoodCheckin.find({ user: { $in: sharing }, day: { $gte: from } })
        .select("user mood sleep energy tags")
        .lean();
      for (const id of sharing) summaries[id] = summarizeCheckins(entries.filter((e) => String(e.user) === id));
    }

    return NextResponse.json({
      bookings: bookings.map((b) => ({
        ...serializeBooking(b, therapistId),
        checkins:
          inCare(b) && b.user && summaries[String(b.user._id)] ? summaries[String(b.user._id)] : null,
      })),
    });
  } catch (error) {
    console.error("Error loading therapist bookings:", error);
    return NextResponse.json({ error: "Failed to load clients" }, { status: 500 });
  }
}
