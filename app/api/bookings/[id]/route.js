import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Booking from "@/models/Booking";
import { canAccessBooking } from "@/libs/bookingAccess";

// Fields a client page may read. Never includes the user's contact details or the token hash.
const PUBLIC_FIELDS =
  "therapist planName planType status sessionsTotal sessionsUsed paymentStatus calendlyEventUrl amount currency createdAt";

const THERAPIST_FIELDS =
  "firstName lastName photo calendly specialties therapyTypes clientFocus language availability yearsOfExperience bio";

async function loadAuthorized(req, id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { error: NextResponse.json({ error: "Invalid booking ID" }, { status: 400 }) };
  }

  await connectMongo();
  const booking = await Booking.findById(id).select("+accessTokenHash user").lean();

  // Same response for "doesn't exist" and "not yours" so IDs can't be probed.
  if (!booking || !(await canAccessBooking(req, booking))) {
    return { error: NextResponse.json({ error: "Booking not found" }, { status: 404 }) };
  }
  return { booking };
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const { error } = await loadAuthorized(req, id);
    if (error) return error;

    const booking = await Booking.findById(id)
      .select(PUBLIC_FIELDS)
      .populate({ path: "therapist", select: THERAPIST_FIELDS })
      .lean();

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error fetching booking:", error);
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

// The only client-side update is "I scheduled my session in Calendly".
// Payment status, session counts and order IDs are set server-side by the Cashfree routes.
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const { error, booking } = await loadAuthorized(req, id);
    if (error) return error;

    const body = await req.json().catch(() => ({}));
    if (body.status !== "session_booked") {
      return NextResponse.json({ error: "Unsupported update" }, { status: 400 });
    }

    const current = await Booking.findById(booking._id).select("paymentStatus status").lean();
    if (current.paymentStatus !== "paid" || current.status === "cancelled") {
      return NextResponse.json({ error: "Booking is not paid" }, { status: 409 });
    }

    const calendlyEventUrl =
      typeof body.calendlyEventUrl === "string" && /^https:\/\/api\.calendly\.com\//.test(body.calendlyEventUrl)
        ? body.calendlyEventUrl.slice(0, 500)
        : undefined;

    const updated = await Booking.findByIdAndUpdate(
      booking._id,
      { $set: { status: "session_booked", ...(calendlyEventUrl && { calendlyEventUrl }) } },
      { new: true, runValidators: true }
    )
      .select(PUBLIC_FIELDS)
      .populate({ path: "therapist", select: "firstName lastName photo calendly specialties" })
      .lean();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
