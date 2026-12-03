import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import DailyRitual from "@/models/DailyRitual";
import { dayKey } from "@/lib/moodDay";
import { promptForDay } from "@/lib/dailyRitual";

export const dynamic = "force-dynamic";

// Records today's ritual steps: { step: "breathe" } or { step: "reflect", text }.
export async function POST(req) {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) ?? {};
  const day = dayKey();
  let $set;

  if (body.step === "breathe") {
    $set = { breathedAt: new Date() };
  } else if (body.step === "reflect") {
    const text = typeof body.text === "string" ? body.text.trim().slice(0, 500) : "";
    if (!text) return NextResponse.json({ error: "Write a few words first." }, { status: 400 });
    $set = { reflection: text, reflectionPrompt: promptForDay(day), reflectedAt: new Date() };
  } else {
    return NextResponse.json({ error: "Unknown step" }, { status: 400 });
  }

  try {
    await connectMongo();
    const r = await DailyRitual.findOneAndUpdate(
      { user: userId, day },
      { $set },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    return NextResponse.json({
      day: r.day,
      breathed: Boolean(r.breathedAt),
      reflection: r.reflection || "",
    });
  } catch (error) {
    console.error("Error saving ritual:", error);
    return NextResponse.json({ error: "Couldn't save. Please try again." }, { status: 500 });
  }
}
