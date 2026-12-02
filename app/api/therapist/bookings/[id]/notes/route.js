import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import { getTherapistId } from "@/libs/requireTherapist";
import { serializeBooking } from "@/libs/therapistBookings";
import Booking from "@/models/Booking";
import "@/models/User";
import { sendPostSessionEmail } from "@/libs/emails";

export const dynamic = "force-dynamic";

const SUMMARY_MAX = 2000;
const HOMEWORK_MAX = 1000;

export async function POST(req, { params }) {
  const therapistId = await getTherapistId();
  if (!therapistId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const summary = typeof body?.summary === "string" ? body.summary.trim() : "";
  const homework = typeof body?.homework === "string" ? body.homework.trim() : "";
  if (!summary) {
    return NextResponse.json({ error: "Summary is required" }, { status: 400 });
  }
  if (summary.length > SUMMARY_MAX) {
    return NextResponse.json(
      { error: `Summary must be at most ${SUMMARY_MAX} characters` },
      { status: 400 }
    );
  }
  if (homework.length > HOMEWORK_MAX) {
    return NextResponse.json(
      { error: `"Try this before next time" must be at most ${HOMEWORK_MAX} characters` },
      { status: 400 }
    );
  }

  let sessionDate = new Date();
  if (body?.sessionDate) {
    sessionDate = new Date(body.sessionDate);
    if (Number.isNaN(sessionDate.getTime())) {
      return NextResponse.json({ error: "Invalid session date" }, { status: 400 });
    }
  }

  try {
    await connectMongo();

    const booking = await Booking.findById(id).select("therapist paymentStatus").lean();
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (String(booking.therapist) !== String(therapistId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (booking.paymentStatus !== "paid") {
      return NextResponse.json(
        { error: "Notes can only be added to paid bookings" },
        { status: 400 }
      );
    }

    // Ownership is re-checked in the filter so the write can't race a reassignment.
    const ownerFilter = { _id: id, therapist: therapistId };
    await Booking.updateOne(
      ownerFilter,
      { $push: { sessionNotes: { sessionDate, summary, homework } } },
      { runValidators: true }
    );
    // Sessions are counted when the client schedules them (PATCH /api/bookings/[id]),
    // not here, so notes don't double-count.

    const updated = await Booking.findOne(ownerFilter)
      .populate({ path: "user", select: "name email" })
      .lean();

    // The promised "post-session email with next steps" goes out with the note.
    if (updated?.user?.email) {
      try {
        await sendPostSessionEmail(
          updated.user.email,
          updated.user.name || updated.user.email.split("@")[0],
          Math.max((updated.sessionsTotal || 0) - (updated.sessionsUsed || 0), 0)
        );
      } catch (e) {
        console.error("Post-session email failed:", e.message);
      }
    }

    return NextResponse.json({ booking: serializeBooking(updated) }, { status: 201 });
  } catch (error) {
    console.error("Error adding session note:", error);
    return NextResponse.json({ error: "Failed to save note" }, { status: 500 });
  }
}
