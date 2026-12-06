import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import { companionTier, usageFor } from "@/libs/companionAccess";
import CompanionChat from "@/models/CompanionChat";
import MoodCheckin from "@/models/MoodCheckin";
import Habit from "@/models/Habit";
import { dayKey, lastNDays } from "@/lib/moodDay";
import { serializeHabit } from "@/lib/habits";
import {
  COMPANION_SYSTEM_PROMPT,
  HISTORY_FOR_MODEL,
  MAX_MESSAGE_CHARS,
  buildContext,
  crisisReply,
  looksLikeCrisis,
} from "@/lib/companion";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Model is configurable so the owner can trade cost for quality without a code change.
const MODEL = process.env.COMPANION_MODEL || "claude-opus-5-5";
const VISIBLE_HISTORY = 60;

let client;
function anthropic() {
  // Reads ANTHROPIC_API_KEY from the environment (set it in Vercel as a secret).
  if (!client) client = new Anthropic();
  return client;
}

/**
 * Takes one message from the member's allowance, atomically (two tabs can't both use the
 * last one). Returns an undo function, or null when the limit is already reached.
 */
async function reserveMessage(chatId, access) {
  const { limit } = access;
  if (access.period === "total") {
    const ok = await CompanionChat.updateOne(
      { _id: chatId, $or: [{ trialUsed: { $lt: limit } }, { trialUsed: { $exists: false } }] },
      { $inc: { trialUsed: 1 } }
    );
    return ok.modifiedCount ? () => CompanionChat.updateOne({ _id: chatId }, { $inc: { trialUsed: -1 } }) : null;
  }
  const today = dayKey();
  if (limit < 1) return null;
  // First message of a new day resets the counter; otherwise count up to the limit.
  const fresh = await CompanionChat.updateOne(
    { _id: chatId, usageDay: { $ne: today } },
    { $set: { usageDay: today, usageCount: 1 } }
  );
  const ok = fresh.modifiedCount
    ? fresh
    : await CompanionChat.updateOne(
        { _id: chatId, usageDay: today, usageCount: { $lt: limit } },
        { $inc: { usageCount: 1 } }
      );
  return ok.modifiedCount
    ? () => CompanionChat.updateOne({ _id: chatId, usageDay: today }, { $inc: { usageCount: -1 } })
    : null;
}

function publicState(access, chat) {
  return {
    available: Boolean(process.env.ANTHROPIC_API_KEY),
    access: {
      tier: access.tier,
      label: access.label,
      therapistContext: access.therapistContext,
      starterEndsAt: access.starterEndsAt,
      ...usageFor(access, chat),
    },
    consented: Boolean(chat?.consentAt),
    useTherapistNotes: Boolean(chat?.useTherapistNotes),
    messages: (chat?.messages || []).slice(-VISIBLE_HISTORY).map((m) => ({
      id: String(m._id),
      role: m.role,
      content: m.content,
      crisis: Boolean(m.crisis),
      at: m.at,
    })),
  };
}

export async function GET() {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectMongo();
    const [access, chat] = await Promise.all([companionTier(userId), CompanionChat.findOne({ user: userId }).lean()]);
    return NextResponse.json(publicState(access, chat));
  } catch (error) {
    console.error("Error loading companion:", error);
    return NextResponse.json({ error: "Couldn't load your companion." }, { status: 500 });
  }
}

// Settings: { consent: true } and/or { useTherapistNotes: boolean }
export async function PATCH(req) {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => null)) ?? {};
  const $set = {};
  if (body.consent === true) $set.consentAt = new Date();
  if (typeof body.useTherapistNotes === "boolean") $set.useTherapistNotes = body.useTherapistNotes;
  if (!Object.keys($set).length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  try {
    await connectMongo();
    const chat = await CompanionChat.findOneAndUpdate({ user: userId }, { $set }, { new: true, upsert: true }).lean();
    return NextResponse.json(publicState(await companionTier(userId), chat));
  } catch (error) {
    console.error("Error saving companion settings:", error);
    return NextResponse.json({ error: "Couldn't save. Please try again." }, { status: 500 });
  }
}

// Deletes the whole conversation (right to erasure). Usage counters are kept so limits still apply.
export async function DELETE() {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectMongo();
    await CompanionChat.updateOne({ user: userId }, { $set: { messages: [] } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error clearing companion:", error);
    return NextResponse.json({ error: "Couldn't delete. Please try again." }, { status: 500 });
  }
}

// { message } → the companion's reply.
export async function POST(req) {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) ?? {};
  const text = typeof body.message === "string" ? body.message.trim().slice(0, MAX_MESSAGE_CHARS) : "";
  if (!text) return NextResponse.json({ error: "Write a message first." }, { status: 400 });

  try {
    await connectMongo();
    const access = await companionTier(userId);
    let chat = await CompanionChat.findOne({ user: userId }).lean();
    if (!chat?.consentAt) {
      return NextResponse.json({ error: "Please agree to the companion terms first." }, { status: 403 });
    }

    const userMsg = { role: "user", content: text, crisis: looksLikeCrisis(text), at: new Date() };
    let replyText;
    let replyCrisis = false;
    let undoReservation = null;

    if (userMsg.crisis) {
      // Clear risk: give crisis support immediately, without depending on the model, and
      // even when the message limit is reached. It doesn't count towards the limit.
      replyText = crisisReply(access.therapistName);
      replyCrisis = true;
    } else {
      if (!process.env.ANTHROPIC_API_KEY) {
        return NextResponse.json({ error: "The companion isn't switched on yet. Please try again later." }, { status: 503 });
      }

      undoReservation = await reserveMessage(chat._id, access);
      if (!undoReservation) {
        const fresh = await CompanionChat.findById(chat._id).lean();
        return NextResponse.json(
          {
            error:
              access.period === "total"
                ? "You've used your free messages. Choose a plan to keep talking."
                : "You've reached today's message limit. It resets at midnight (India time).",
            limitReached: true,
            ...publicState(access, fresh),
          },
          { status: 429 }
        );
      }

      try {
        const today = dayKey();
        const week = lastNDays(7);
        const [checkins, habits] = await Promise.all([
          MoodCheckin.find({ user: userId, day: { $gte: week[0] } }).select("day mood sleep energy tags").sort({ day: 1 }).lean(),
          Habit.find({ user: userId, archived: false }).lean(),
        ]);
        const context = buildContext({
          firstName: access.firstName,
          therapistName: access.therapistName,
          checkins,
          habits: habits.map((h) => serializeHabit(h, today)),
          homework: access.therapistContext && chat.useTherapistNotes ? access.latestHomework : null,
        });

        const history = chat.messages.slice(-HISTORY_FOR_MODEL).map((m) => ({ role: m.role, content: m.content }));
        // The API needs the first message to be from the user.
        while (history.length && history[0].role !== "user") history.shift();

        const response = await anthropic().beta.messages.create({
          model: MODEL,
          max_tokens: 2000,
          output_config: { effort: "low" },
          // If the model declines, the API retries on a fallback model in the same call.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: [
            { type: "text", text: COMPANION_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
            { type: "text", text: context },
          ],
          messages: [...history, { role: "user", content: text }],
        });

        if (response.stop_reason === "refusal") {
          replyText =
            "I'm not able to help with that one, but I'm here for anything else on your mind. If something feels urgent, call your local emergency number. In India, Tele-MANAS (14416) is free and open 24×7; elsewhere, findahelpline.com lists free helplines.";
        } else {
          replyText = response.content
            .filter((b) => b.type === "text")
            .map((b) => b.text)
            .join("\n")
            .trim();
        }
        if (!replyText) replyText = "Sorry, I lost my words for a second. Could you say that again?";
      } catch (error) {
        // No reply, so the message doesn't count.
        await undoReservation().catch(() => {});
        throw error;
      }
    }

    chat = await CompanionChat.findOneAndUpdate(
      { _id: chat._id },
      {
        $push: {
          messages: {
            $each: [userMsg, { role: "assistant", content: replyText.slice(0, 8000), crisis: replyCrisis, at: new Date() }],
            $slice: -400,
          },
        },
      },
      { new: true }
    ).lean();

    return NextResponse.json(publicState(access, chat));
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "The companion is busy right now. Please try again in a minute." }, { status: 503 });
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`Companion API error ${error.status}:`, error.message);
      return NextResponse.json({ error: "The companion couldn't reply just now. Please try again." }, { status: 502 });
    }
    console.error("Companion error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
