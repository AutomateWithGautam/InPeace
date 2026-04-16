import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Booking from "@/models/Booking";

export async function GET(_req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid booking ID" },
        { status: 400 }
      );
    }

    await connectMongo();

    const booking = await Booking.findById(id)
      .populate({
        path: "therapist",
        select: "firstName lastName photo calendly specialties therapyTypes clientFocus language availability yearsOfExperience bio",
      })
      .populate({
        path: "user",
        select: "email phone name",
      })
      .lean();

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error fetching booking:", error);
    return NextResponse.json(
      { error: "Failed to fetch booking" },
      { status: 500 }
    );
  }
}

export async function PATCH(req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid booking ID" },
        { status: 400 }
      );
    }

    const updates = await req.json();
    const allowed = ["status", "paymentStatus", "calendlyEventUrl", "sessionsUsed", "orderId"];
    const filtered = {};
    for (const key of allowed) {
      if (updates[key] !== undefined) filtered[key] = updates[key];
    }

    if (Object.keys(filtered).length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update" },
        { status: 400 }
      );
    }

    await connectMongo();

    const booking = await Booking.findByIdAndUpdate(
      id,
      { $set: filtered },
      { new: true, runValidators: true }
    )
      .populate({
        path: "therapist",
        select: "firstName lastName photo calendly specialties",
      })
      .lean();

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}
