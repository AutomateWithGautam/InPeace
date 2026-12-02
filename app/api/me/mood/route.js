import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import MoodCheckin from "@/models/MoodCheckin";
import { dayKey } from "@/lib/moodDay";
import { cleanTags } from "@/lib/checkinTags";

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
  const scale = (v) => (Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 5 ? Number(v) : undefined);
  const extras = { sleep: scale(body?.sleep), energy: scale(body?.energy), tags: cleanTags(body?.tags) };
  const $unset = {};
  for (const k of ["sleep", "energy"]) if (extras[k] === undefined) { delete extras[k]; $unset[k] = 1; }

  try {
    await connectMongo();
    const entry = await MoodCheckin.findOneAndUpdate(
      { user: userId, day },
      { $set: { mood, note, ...extras }, ...(Object.keys($unset).length ? { $unset } : {}) },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();

    return NextResponse.json({
      day: entry.day,
      mood: entry.mood,
      note: entry.note || "",
      sleep: entry.sleep || null,
      energy: entry.energy || null,
      tags: entry.tags || [],
    });
  } catch (error) {
    console.error("Error saving mood check-in:", error);
    return NextResponse.json({ error: "Failed to save check-in" }, { status: 500 });
  }
}
