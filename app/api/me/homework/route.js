import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import Booking from "@/models/Booking";

export const dynamic = "force-dynamic";

const STATUSES = ["done", "tried", "not_yet"];

// { noteId, status: "done" | "tried" | "not_yet" } — the client's update on their therapist's homework.
export async function POST(req) {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) ?? {};
  if (!mongoose.Types.ObjectId.isValid(body.noteId) || !STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }

  try {
    await connectMongo();
    const res = await Booking.updateOne(
      { user: userId, paymentStatus: "paid", "sessionNotes._id": body.noteId },
      {
        $set: {
          "sessionNotes.$.homeworkStatus": body.status,
          "sessionNotes.$.homeworkUpdatedAt": new Date(),
        },
      }
    );
    if (!res.matchedCount) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ noteId: body.noteId, homeworkStatus: body.status });
  } catch (error) {
    console.error("Error saving homework status:", error);
    return NextResponse.json({ error: "Couldn't save. Please try again." }, { status: 500 });
  }
}
