// Content for the daily ritual. Everyone sees the same prompt and note on a given
// day (picked from the IST day key), so it feels like "today's" and changes tomorrow.

export const REFLECTION_PROMPTS = [
  "What's one small thing that went okay today?",
  "What is something you're carrying that you could set down for a moment?",
  "Who or what made you feel a little lighter recently?",
  "What does your body need right now?",
  "What's one thing you handled better than you expected?",
  "Name a worry. What's the smallest next step on it?",
  "What would you say to a friend who felt the way you feel today?",
  "What's something you're looking forward to, however small?",
  "When did you feel most like yourself this week?",
  "What drained you today, and what refilled you?",
  "What's one boundary that would make tomorrow easier?",
  "What are you proud of that nobody else noticed?",
  "What thought keeps coming back today? Is it a fact or a feeling?",
  "What's one kind thing you can do for yourself tonight?",
  "Which moment today would you like to remember?",
  "What helped you get through a hard moment recently?",
  "If today had a weather forecast, what would it be, and why?",
  "What's something you'd like to tell your therapist next time?",
  "What are three things you can see, hear or feel right now?",
  "What's one thing you can let be 'good enough' today?",
  "Who do you want to reach out to this week?",
  "What's a small win from the last few days?",
  "What did you need today that you didn't get? Where could it come from?",
  "What would make tomorrow 1% better?",
  "What are you grateful for in this exact moment?",
  "What feeling showed up the most today?",
  "What's one thing you'd like to stop being hard on yourself about?",
  "Where did you find a little calm today?",
  "What's something you've learned about yourself lately?",
  "What do you want to remember the next time things feel heavy?",
];

export const KIND_NOTES = [
  "You showed up for yourself today. That counts more than you think.",
  "Healing isn't a straight line. Today is still part of the path.",
  "You don't have to have it all figured out to be doing okay.",
  "Rest is not a reward you have to earn.",
  "Small steps are still steps. You took three today.",
  "Your feelings make sense, even the messy ones.",
  "Be as patient with yourself as you would be with someone you love.",
  "You've survived every hard day so far. That's a real track record.",
  "Asking for help is a strength, not a setback.",
  "It's okay to go slowly. You're still moving.",
  "Today you made a little room for yourself. Keep that room.",
  "You are more than your worst day.",
  "Some days, getting through is the achievement.",
  "Noticing how you feel is the first step to caring for it.",
  "You deserve the same kindness you give others.",
  "Progress can be quiet. Quiet progress is still progress.",
  "Breathe out. You did enough today.",
  "There's no right way to feel. There's only your way, today.",
  "Tomorrow is a fresh page, and you've already practised for it.",
  "Being gentle with yourself is a skill. You're building it.",
  "You don't need to earn a pause. Take one.",
  "What you're feeling is temporary, even when it doesn't feel that way.",
  "You chose to check in with yourself. That's self-respect.",
  "One calm minute today can make the next one easier.",
  "You are allowed to take up space.",
  "Even on cloudy days, you kept going.",
  "Your pace is the right pace.",
  "You're doing something brave by paying attention to your mind.",
  "Little rituals build steady days.",
  "See you tomorrow. We'll be here.",
];

function indexFor(day, len, salt) {
  let h = salt;
  for (const ch of String(day)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % len;
}

export const promptForDay = (day) => REFLECTION_PROMPTS[indexFor(day, REFLECTION_PROMPTS.length, 7)];
export const kindNoteForDay = (day) => KIND_NOTES[indexFor(day, KIND_NOTES.length, 13)];
