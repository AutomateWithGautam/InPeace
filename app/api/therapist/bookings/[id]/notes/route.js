import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import { requireApprovedTherapist } from "@/libs/requireTherapist";
import { serializeBooking } from "@/libs/therapistBookings";
import Booking from "@/models/Booking";
import "@/models/User";
import { sendPostSessionEmail } from "@/libs/emails";

export const dynamic = "force-dynamic";

const SUMMARY_MAX = 2000;
const HOMEWORK_MAX = 1000;

export async function POST(req, { params }) {
  const auth = await requireApprovedTherapist();
  if (auth.response) return auth.response;
  const therapistId = auth.id;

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
    // A note is for a session that has happened: not in the future, not years back.
    const DAY = 24 * 60 * 60 * 1000;
    if (sessionDate.getTime() > Date.now() + DAY || sessionDate.getTime() < Date.now() - 365 * DAY) {
      return NextResponse.json({ error: "Session date must be within the last year" }, { status: 400 });
    }
  }

  try {
    await connectMongo();

    const booking = await Booking.findById(id).select("therapist paymentStatus status").lean();
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (String(booking.therapist) !== String(therapistId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (booking.status === "cancelled") {
      return NextResponse.json({ error: "This client's plan has ended, so new notes can't be added." }, { status: 400 });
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
      { $push: { sessionNotes: { sessionDate, summary, homework, therapist: therapistId } } },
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

    return NextResponse.json({ booking: serializeBooking(updated, therapistId) }, { status: 201 });
  } catch (error) {
    console.error("Error adding session note:", error);
    return NextResponse.json({ error: "Failed to save note" }, { status: 500 });
  }
}
