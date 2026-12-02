// Habit tracker: preset 30-day programs, starter packs, and streak maths.
// Pure functions only, so the client and the API share them.

export const MAX_ACTIVE_HABITS = 8;
export const PROGRAM_DAYS = 30;

const pushups = (d) => Math.min(5 + Math.floor(((d - 1) * 45) / 29), 50);
const coldSecs = (d) => Math.min(15 + (d - 1) * 5, 120);
const walkMins = (d) => Math.min(10 + Math.floor((d - 1) / 3) * 2, 30);
const breathMins = (d) => (d <= 10 ? 2 : d <= 20 ? 4 : 5);

// Split a rep count into a few even sets (e.g. 23 -> [8, 8, 7]).
const toSets = (n) => {
  const count = n <= 10 ? 2 : n <= 30 ? 3 : 4;
  return Array.from({ length: count }, (_, i) => Math.floor(n / count) + (i < n % count ? 1 : 0));
};
const sunsetMins = (d) => (d <= 10 ? 30 : d <= 20 ? 45 : 60);

/*
 * Each program gives a small, specific task for day 1–30, plus a guided activity
 * the member can do right in the dashboard:
 *   breath    – animated breathing for N seconds
 *   timer     – countdown for N seconds, with steps
 *   reps      – tick off sets
 *   journal   – a few short prompts (not saved)
 *   checklist – tick every item
 *   check     – custom habit, just mark it done
 */
export const PROGRAMS = {
  "cold-shower": {
    name: "Cold Shower",
    emoji: "🚿",
    blurb: "End your shower cold. A little longer each day.",
    time: "1–3 min",
    why: "A short, safe dose of cold trains you to stay calm when your body feels stressed, and many people find it leaves them more awake.",
    how: "Shower as usual, then finish with cold water. You start with 15 seconds and add 5 seconds a day, up to 2 minutes.",
    caution: "Skip this one if you have a heart condition or high blood pressure, or check with your doctor first.",
    tips: [
      "Breathe out slowly as the cold hits. A long exhale tells your body it's safe.",
      "Start with your hands and feet, then move the water to your chest.",
      "Count down out loud. It gives your mind something to hold on to.",
      "Notice the urge to step out, and stay one breath longer.",
      "The first few seconds are the hardest. It gets easier after that.",
    ],
    task: (d) => `Finish with ${coldSecs(d)} seconds of cold water. Breathe slowly through it.`,
    activity: (d) => ({
      type: "timer",
      seconds: coldSecs(d),
      cta: "Start the cold",
      steps: ["Shower as usual.", "When you're ready, turn the water to cold.", "Breathe out slowly until the timer ends."],
    }),
  },
  pushups: {
    name: "Push-ups",
    emoji: "💪",
    blurb: "From 5 to 50 push-ups in 30 days. Knees are fine.",
    time: "3–8 min",
    why: "Short bursts of movement lift your mood and energy, and keeping a small promise to yourself every day builds confidence.",
    how: "Day 1 is 5 push-ups. It grows a little every day to 50 by day 30, split into sets with rests in between.",
    tips: [
      "Knee push-ups or wall push-ups count. Good form beats more reps.",
      "Rest 30 to 60 seconds between sets.",
      "Keep your body in a straight line from head to knees or heels.",
      "Breathe out as you push up.",
      "If today feels heavy, do what you can. Showing up is the habit.",
    ],
    task: (d) => `${pushups(d)} push-ups today. Split them into sets if you need to.`,
    activity: (d) => ({ type: "reps", total: pushups(d), sets: toSets(pushups(d)), unit: "push-ups" }),
  },
  walk: {
    name: "Daily Walk",
    emoji: "🚶",
    blurb: "A short walk outside, every day. Phone in pocket.",
    time: "10–30 min",
    why: "Time outside and gentle movement are some of the simplest ways to ease stress and clear your head.",
    how: "Start with a 10-minute walk. Every few days it gets 2 minutes longer, up to 30 minutes.",
    tips: [
      "Leave your headphones off for the first five minutes and just listen.",
      "Look up. Notice the sky, trees, buildings.",
      "Walk a little slower than usual. This isn't exercise, it's a reset.",
      "Try a new street or route today.",
      "Notice your feet touching the ground, step by step.",
    ],
    task: (d) => `Walk for ${walkMins(d)} minutes. Notice three things you can see or hear.`,
    activity: (d) => ({
      type: "timer",
      seconds: walkMins(d) * 60,
      cta: "Start walking",
      flexible: true,
      steps: ["Put your phone on silent and in your pocket.", "Walk at an easy pace.", "Notice three things you can see or hear."],
    }),
  },
  gratitude: {
    name: "Gratitude",
    emoji: "🙏",
    blurb: "Three small good things, written down each night.",
    time: "3 min",
    why: "Noticing small good things trains your attention to find them, which can soften a hard day and help you sleep better.",
    how: "Each evening, write three short good things from your day. Once a week you also thank someone.",
    tips: [
      "Small is perfect: a good cup of chai counts.",
      "Be specific. \"My sister called\" beats \"family\".",
      "Write why it was good, not just what happened.",
      "On a hard day, one good thing is enough.",
      "Try to notice something you'd normally overlook.",
    ],
    task: (d) =>
      d % 7 === 0
        ? "Write three good things, and send a thank-you message to one person."
        : "Write down three small good things from today.",
    activity: (d) => ({
      type: "journal",
      prompts: ["Something small that went well today", "Someone who made today a little better", "Something you did that you're glad about"],
      extra: d % 7 === 0 ? "I sent a thank-you message to someone" : null,
    }),
  },
  breathwork: {
    name: "Breathwork",
    emoji: "🌬️",
    blurb: "A few minutes of slow breathing to settle your body.",
    time: "2–5 min",
    why: "Breathing out for longer than you breathe in slows your heart rate and signals your body that it's safe to relax.",
    how: "Follow the circle: breathe in for 4, out for 6. You start with 2 minutes and build up to 5.",
    tips: [
      "Breathe through your nose if you can.",
      "Let your belly rise, not your shoulders.",
      "If your mind wanders, gently come back to the count.",
      "Sit or lie down somewhere you won't be interrupted.",
      "Try it before something stressful, not only after.",
    ],
    task: (d) => `${breathMins(d)} minutes of slow breathing: in for 4, out for 6.`,
    activity: (d) => ({ type: "breath", seconds: breathMins(d) * 60, inhale: 4, exhale: 6 }),
  },
  "digital-sunset": {
    name: "Digital Sunset",
    emoji: "🌅",
    blurb: "Screens off before bed, so your mind can wind down.",
    time: "Each evening",
    why: "Screens keep your mind switched on and the light can delay sleep. A screen-free wind-down helps you fall asleep sooner.",
    how: "Put screens away 30 minutes before bed at first, then 45, then 60 minutes by the last 10 days.",
    tips: [
      "Set an alarm for your sunset time, then put the phone away when it rings.",
      "Charge your phone outside the bedroom, or across the room.",
      "Keep a book or journal by your bed instead.",
      "Dim the lights at sunset time.",
      "Tell the people you live with, so they can join in.",
    ],
    task: (d) => `Put screens away ${sunsetMins(d)} minutes before bed.`,
    activity: (d) => ({
      type: "checklist",
      items: [
        `Phone and laptop away ${sunsetMins(d)} minutes before bed`,
        "Phone charging away from my bed",
        "Did something screen-free (reading, stretching, music, journaling)",
      ],
    }),
  },
};

// Goal-based starter packs. Anyone can pick any pack or program.
export const PACKS = [
  { key: "calm", name: "Calm & clarity", emoji: "🍃", programs: ["breathwork", "gratitude", "digital-sunset"] },
  { key: "strength", name: "Discipline & strength", emoji: "🔥", programs: ["cold-shower", "pushups", "walk"] },
  { key: "sleep", name: "Better sleep", emoji: "🌙", programs: ["digital-sunset", "walk", "breathwork"] },
];

const MS_DAY = 86400000;
const toUTC = (day) => {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
export const addDays = (day, n) => new Date(toUTC(day) + n * MS_DAY).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((toUTC(b) - toUTC(a)) / MS_DAY);

/**
 * Current streak with "freeze" days: you start with one freeze and earn another
 * every 7 completed days (max 2 banked). A missed day uses a freeze instead of
 * breaking the streak. Today not being done yet never breaks it.
 */
export function streakInfo(completions, startDay, today) {
  const done = new Set(completions);
  let streak = 0;
  let frozen = 0;
  // Walk forward from the start so freezes are earned in order.
  let freezes = 1;
  let run = 0;
  let sinceEarn = 0;
  for (let d = startDay; daysBetween(d, today) >= 0; d = addDays(d, 1)) {
    if (done.has(d)) {
      run += 1;
      sinceEarn += 1;
      if (sinceEarn === 7) {
        freezes = Math.min(freezes + 1, 2);
        sinceEarn = 0;
      }
    } else if (d === today) {
      // Still time today.
    } else if (run > 0 && freezes > 0) {
      freezes -= 1;
      frozen += 1;
    } else {
      run = 0;
      sinceEarn = 0;
      frozen = 0;
    }
  }
  streak = run;
  return { streak, freezesLeft: freezes, frozenDays: frozen, doneToday: done.has(today) };
}

/** Shapes a Habit document for the dashboard. */
export function serializeHabit(h, today) {
  const program = h.program ? PROGRAMS[h.program] : null;
  const dayNumber = Math.min(daysBetween(h.startDay, today) + 1, PROGRAM_DAYS);
  const inRun = h.completions.filter((d) => d >= h.startDay);
  const finished = program && inRun.length >= PROGRAM_DAYS;
  return {
    id: String(h._id),
    name: h.name,
    emoji: h.emoji,
    program: h.program || null,
    startDay: h.startDay,
    restarts: h.restarts || 0,
    // Last 7 days, oldest first, for the little dot row.
    week: Array.from({ length: 7 }, (_, i) => {
      const d = addDays(today, i - 6);
      return { day: d, done: h.completions.includes(d) };
    }),
    ...streakInfo(inRun, h.startDay, today),
    ...(program
      ? {
          programDay: dayNumber,
          programDone: inRun.length,
          programTotal: PROGRAM_DAYS,
          finished,
          todayTask: finished ? "Program complete. Keep it going, or start a fresh run." : program.task(dayNumber),
          time: program.time,
          why: program.why,
          tip: program.tips[(dayNumber - 1) % program.tips.length],
          activity: finished ? { type: "check" } : program.activity(dayNumber),
          // Past day 30 without finishing: offer a restart.
          overdue: !finished && daysBetween(h.startDay, today) + 1 > PROGRAM_DAYS,
        }
      : { activity: { type: "check" } }),
  };
}
