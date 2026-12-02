import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getTherapistId } from "@/libs/requireTherapist";
import Booking from "@/models/Booking";
import { serializeBooking } from "@/libs/therapistBookings";
import MoodCheckin from "@/models/MoodCheckin";
import { lastNDays } from "@/lib/moodDay";
import { summarizeCheckins } from "@/lib/checkinTags";
// Registers the User model so populate("user") works.
import "@/models/User";

export const dynamic = "force-dynamic";

export async function GET() {
  const therapistId = await getTherapistId();
  if (!therapistId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectMongo();
    const bookings = await Booking.find({
      therapist: therapistId,
      paymentStatus: "paid",
    })
      .sort({ createdAt: -1 })
      .populate({ path: "user", select: "name email shareCheckinsWithTherapist" })
      .lean();

    // Clients who opted in: a 14-day check-in summary (averages and tags only, never notes).
    const sharing = [...new Set(bookings.filter((b) => b.user?.shareCheckinsWithTherapist).map((b) => String(b.user._id)))];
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
        ...serializeBooking(b),
        checkins: b.user && summaries[String(b.user._id)] ? summaries[String(b.user._id)] : null,
      })),
    });
  } catch (error) {
    console.error("Error loading therapist bookings:", error);
    return NextResponse.json({ error: "Failed to load clients" }, { status: 500 });
  }
}
