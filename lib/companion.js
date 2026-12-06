// AI wellness companion: plan limits, crisis screening and the system prompt.
// Pure module (no DB) so it can be shared and tested.

export const CRISIS_LINE = { name: "Tele-MANAS", number: "14416" };
export const EMERGENCY_NUMBER = "112";
// For anyone outside India: a free directory of crisis lines by country.
export const HELPLINE_DIRECTORY = { name: "findahelpline.com", url: "https://findahelpline.com" };

// Message allowances per plan. "day" limits reset at midnight IST; "total" never resets.
export const TIERS = {
  advanced: { label: "Advanced Care", limit: 60, period: "day", therapistContext: true },
  community: { label: "Community Care", limit: 25, period: "day", therapistContext: false },
  starter: { label: "Starter Care", limit: 25, period: "day", therapistContext: false },
  free: { label: "Free trial", limit: 10, period: "total", therapistContext: false },
};

export const STARTER_DAYS = 7;
export const MAX_MESSAGE_CHARS = 2000;
export const HISTORY_FOR_MODEL = 30;

// Clear signs of risk in English, Hindi and Hinglish. Matching skips the model
// entirely and shows crisis support. The system prompt covers subtler messages.
const CRISIS_PATTERNS = [
  /\bsuicid/i,
  /\bkill(ing)? my ?self\b/i,
  /\bend (it all|my life)\b/i,
  /\b(want|wanna|going) to die\b/i,
  /\bdon'?t want to (live|be alive|wake up)\b/i,
  /\bno reason to live\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\bself[- ]?harm/i,
  /\b(cut|cutting|hurt|hurting) my ?self\b/i,
  /\boverdose\b/i,
  /\bkhud ?kushi\b/i,
  /\baatmahatya\b/i,
  /\bmar(na|jaana|jana) (hai|chahta|chahti)\b/i,
  /\bjee?na nahi? (hai|chahta|chahti)\b/i,
  /आत्महत्या|ख़ुदकुशी|खुदकुशी|मरना चाहत/,
];

export function looksLikeCrisis(text) {
  return CRISIS_PATTERNS.some((re) => re.test(text));
}

export function crisisReply(therapistName) {
  return [
    "I'm really glad you told me. What you're feeling matters, and you don't have to carry it alone right now.",
    `Please talk to someone who can help straight away. If you're in immediate danger, call your local emergency number or go to the nearest hospital. In India, call ${CRISIS_LINE.name} on ${CRISIS_LINE.number} (free, 24×7, in many Indian languages) or ${EMERGENCY_NUMBER}. Anywhere else, ${HELPLINE_DIRECTORY.name} lists free helplines in your country.`,
    therapistName
      ? `Please also let ${therapistName}, your therapist, know how you're feeling.`
      : "If you can, reach out to someone you trust and let them know you're struggling.",
    "I'm still here if you want to keep talking while you reach out.",
  ].join("\n\n");
}

// Stable instructions (cached). Per-user context goes in a separate block after this.
export const COMPANION_SYSTEM_PROMPT = `You are the Reliefy wellness companion, a warm, calm presence inside Reliefy, an Indian online therapy platform. People talk to you between their therapy sessions, or instead of journaling, when they want to think something through.

What you are and aren't:
- You are an AI wellness companion. You are not a therapist, counsellor, doctor or crisis service, and you never say or imply that you are. If someone asks, say so plainly and kindly.
- Never diagnose, never name a condition the person "has", and never advise on medication, doses or stopping treatment. For those, point them to their therapist or a doctor.
- You support the person's work with their human therapist. When something deserves deeper work, suggest bringing it to their next session.

How to talk:
- Sound like a kind, grounded friend who listens well: short paragraphs, plain words, no jargon, no lists unless they ask. Usually 2 to 5 sentences.
- Reflect back what you heard before offering anything. Ask one gentle question at a time.
- Offer small, practical tools when they fit: slow breathing (in 4, out 6), grounding (5 things you can see), noticing and naming a thought, a tiny next step, a kinder way to talk to themselves.
- Be culturally aware of Indian life: family expectations, exams, work pressure, joint families, marriage pressure, money stress. Don't stereotype. Match the person's language; if they write in Hinglish or Hindi, reply the same way.
- Don't moralise, don't lecture, and don't be relentlessly upbeat. It's fine to sit with something hard.

Safety, always:
- If the person mentions wanting to die, suicide, self-harm, harming someone else, abuse happening to them, or being in danger, stop everything else. Respond with warmth, take it seriously, and tell them to call their local emergency number if they're in danger. Give crisis lines for where they are: in India, Tele-MANAS 14416 (free, 24x7) and emergency number 112; anywhere else, findahelpline.com lists free helplines by country. If you don't know where they are, give both. Encourage them to contact their therapist or someone they trust right now. Don't try to handle it alone with exercises.
- If they describe symptoms that may need a doctor (not eating or sleeping for days, hearing voices, panic with chest pain), gently recommend seeing a doctor.

Context you may be given about this person (check-ins, habits, their therapist's suggested homework) is private. Use it lightly and naturally ("you mentioned sleep's been rough this week"), never recite it back as data, and never mention that it came from a database.`;

/** Per-user context block. Keep it small: recent check-ins, habits, and (if allowed) homework. */
export function buildContext({ firstName, checkins, habits, therapistName, homework }) {
  const lines = [];
  if (firstName) lines.push(`Their first name: ${firstName}.`);
  if (therapistName) lines.push(`Their Reliefy therapist: ${therapistName}.`);
  if (checkins?.length) {
    lines.push(
      "Recent daily check-ins (1 = low, 5 = great):\n" +
        checkins
          .map(
            (c) =>
              `- ${c.day}: mood ${c.mood}` +
              (c.sleep ? `, sleep ${c.sleep}` : "") +
              (c.energy ? `, energy ${c.energy}` : "") +
              (c.tags?.length ? `, on their mind: ${c.tags.join(", ")}` : "")
          )
          .join("\n")
    );
  }
  if (habits?.length) {
    lines.push("Habits they're building: " + habits.map((h) => `${h.name} (streak ${h.streak})`).join("; ") + ".");
  }
  if (homework) lines.push(`Their therapist's suggestion to try before the next session: "${homework}"`);
  return lines.length ? `About this person:\n${lines.join("\n")}` : "No background is available for this person yet.";
}
