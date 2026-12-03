import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import Habit from "@/models/Habit";
import { dayKey } from "@/lib/moodDay";
import { MAX_ACTIVE_HABITS, PROGRAMS, serializeHabit } from "@/lib/habits";

export const dynamic = "force-dynamic";

export async function GET() {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectMongo();
    const today = dayKey();
    const habits = await Habit.find({ user: userId, archived: false }).sort({ createdAt: 1 }).lean();
    return NextResponse.json({ habits: habits.map((h) => serializeHabit(h, today)) });
  } catch (error) {
    console.error("Error loading habits:", error);
    return NextResponse.json({ error: "Failed to load habits" }, { status: 500 });
  }
}

// { program: "pushups" } or { name: "Read 10 pages", emoji: "📖" }
export async function POST(req) {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) ?? {};
  let doc;
  if (body.program) {
    const p = PROGRAMS[body.program];
    if (!p) return NextResponse.json({ error: "Unknown program" }, { status: 400 });
    doc = { name: p.name, emoji: p.emoji, program: body.program };
  } else {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
    if (!name) return NextResponse.json({ error: "Give your habit a name." }, { status: 400 });
    const emoji = typeof body.emoji === "string" && body.emoji.trim() ? body.emoji.trim().slice(0, 8) : "🌱";
    doc = { name, emoji, program: "" };
  }

  try {
    await connectMongo();
    const active = await Habit.find({ user: userId, archived: false }).select("program").lean();
    if (active.length >= MAX_ACTIVE_HABITS) {
      return NextResponse.json({ error: `You can track up to ${MAX_ACTIVE_HABITS} habits at once.` }, { status: 400 });
    }
    if (doc.program && active.some((h) => h.program === doc.program)) {
      return NextResponse.json({ error: "You're already doing this program." }, { status: 400 });
    }
    const today = dayKey();
    const h = await Habit.create({ ...doc, user: userId, startDay: today });
    return NextResponse.json({ habit: serializeHabit(h.toObject(), today) });
  } catch (error) {
    console.error("Error creating habit:", error);
    return NextResponse.json({ error: "Couldn't add that. Please try again." }, { status: 500 });
  }
}
