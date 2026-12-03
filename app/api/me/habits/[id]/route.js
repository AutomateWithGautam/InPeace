import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import Habit from "@/models/Habit";
import { dayKey } from "@/lib/moodDay";
import { addDays, serializeHabit } from "@/lib/habits";

export const dynamic = "force-dynamic";

// { action: "done" | "undo" | "toggle", day? } (today or yesterday), { action: "restart" }, { action: "archive" }
export async function PATCH(req, { params }) {
  const { id } = await params;
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = (await req.json().catch(() => null)) ?? {};
  const today = dayKey();

  try {
    await connectMongo();
    const habit = await Habit.findOne({ _id: id, user: userId, archived: false });
    if (!habit) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Only today or yesterday can be ticked, so a late-night tick still counts.
    const day = body.day === addDays(today, -1) ? body.day : today;
    if (body.action === "done" || body.action === "undo") {
      // Explicit and idempotent: a double tap or a retried request can't flip it back.
      const done = body.action === "done";
      const updated = await Habit.findOneAndUpdate(
        { _id: habit._id },
        done
          ? { $addToSet: { completions: day }, ...(day < habit.startDay && { $set: { startDay: day } }) }
          : { $pull: { completions: day } },
        { new: true }
      ).lean();
      return NextResponse.json({ habit: serializeHabit(updated, today) });
    }

    if (body.action === "toggle") {
      if (habit.completions.includes(day)) {
        habit.completions = habit.completions.filter((d) => d !== day);
      } else {
        habit.completions.push(day);
        if (day < habit.startDay) habit.startDay = day;
      }
    } else if (body.action === "restart") {
      habit.startDay = today;
      habit.restarts = (habit.restarts || 0) + 1;
    } else if (body.action === "archive") {
      habit.archived = true;
    } else {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    await habit.save();
    return NextResponse.json({ habit: habit.archived ? null : serializeHabit(habit.toObject(), today) });
  } catch (error) {
    console.error("Error updating habit:", error);
    return NextResponse.json({ error: "Couldn't save. Please try again." }, { status: 500 });
  }
}
