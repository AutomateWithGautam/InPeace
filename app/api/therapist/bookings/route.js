import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getTherapistId } from "@/libs/requireTherapist";
import Booking from "@/models/Booking";
import { serializeBooking } from "@/libs/therapistBookings";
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
      .populate({ path: "user", select: "name email" })
      .lean();

    return NextResponse.json({ bookings: bookings.map(serializeBooking) });
  } catch (error) {
    console.error("Error loading therapist bookings:", error);
    return NextResponse.json({ error: "Failed to load clients" }, { status: 500 });
  }
}
