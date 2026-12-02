// Habit tracker: preset 30-day programs, starter packs, and streak maths.
// Pure functions only, so the client and the API share them.

export const MAX_ACTIVE_HABITS = 8;
export const PROGRAM_DAYS = 30;

const pushups = (d) => Math.min(5 + Math.floor(((d - 1) * 45) / 29), 50);
const coldSecs = (d) => Math.min(15 + (d - 1) * 5, 120);
const walkMins = (d) => Math.min(10 + Math.floor((d - 1) / 3) * 2, 30);
const breathMins = (d) => (d <= 10 ? 2 : d <= 20 ? 4 : 5);

// Each program gives a small, specific task for day 1–30.
export const PROGRAMS = {
  "cold-shower": {
    name: "Cold Shower",
    emoji: "🚿",
    blurb: "End your shower cold. A little longer each day.",
    task: (d) => `Finish with ${coldSecs(d)} seconds of cold water. Breathe slowly through it.`,
  },
  pushups: {
    name: "Push-ups",
    emoji: "💪",
    blurb: "From 5 to 50 push-ups in 30 days. Knees are fine.",
    task: (d) => `${pushups(d)} push-ups today. Split them into sets if you need to.`,
  },
  walk: {
    name: "Daily Walk",
    emoji: "🚶",
    blurb: "A short walk outside, every day. Phone in pocket.",
    task: (d) => `Walk for ${walkMins(d)} minutes. Notice three things you can see or hear.`,
  },
  gratitude: {
    name: "Gratitude",
    emoji: "🙏",
    blurb: "Three small good things, written down each night.",
    task: (d) =>
      d % 7 === 0
        ? "Write three good things, and send a thank-you message to one person."
        : "Write down three small good things from today.",
  },
  breathwork: {
    name: "Breathwork",
    emoji: "🌬️",
    blurb: "A few minutes of slow breathing to settle your body.",
    task: (d) => `${breathMins(d)} minutes of slow breathing: in for 4, out for 6.`,
  },
  "digital-sunset": {
    name: "Digital Sunset",
    emoji: "🌅",
    blurb: "Screens off before bed, so your mind can wind down.",
    task: (d) => `Put screens away ${d <= 10 ? 30 : d <= 20 ? 45 : 60} minutes before bed.`,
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
          // Past day 30 without finishing: offer a restart.
          overdue: !finished && daysBetween(h.startDay, today) + 1 > PROGRAM_DAYS,
        }
      : {}),
  };
}
