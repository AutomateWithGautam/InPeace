import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import MoodCheckin from "@/models/MoodCheckin";
import { dayKey } from "@/lib/moodDay";

// Save (or replace) today's check-in.
export async function POST(req) {
  const userId = await getClientUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const mood = Number(body?.mood);
  if (!Number.isInteger(mood) || mood < 1 || mood > 5) {
    return NextResponse.json({ error: "Mood must be 1–5" }, { status: 400 });
  }

  const note = typeof body?.note === "string" ? body.note.trim().slice(0, 280) : "";
  const day = dayKey();

  try {
    await connectMongo();
    const entry = await MoodCheckin.findOneAndUpdate(
      { user: userId, day },
      { $set: { mood, note } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();

    return NextResponse.json({ day: entry.day, mood: entry.mood, note: entry.note || "" });
  } catch (error) {
    console.error("Error saving mood check-in:", error);
    return NextResponse.json({ error: "Failed to save check-in" }, { status: 500 });
  }
}
