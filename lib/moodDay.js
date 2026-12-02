// Calendar-day helpers for mood check-ins. Days are keyed in IST so a late-night
// check-in counts for the day the user is actually living in.
const TZ = "Asia/Kolkata";

export function dayKey(date = new Date()) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** The last `n` day keys, oldest first, ending today. */
export function lastNDays(n, now = new Date()) {
  const days = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    days.push(dayKey(new Date(now.getTime() - i * 24 * 60 * 60 * 1000)));
  }
  return days;
}

export const MOODS = [
  { value: 1, emoji: "😞", label: "Really low" },
  { value: 2, emoji: "😕", label: "Low" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "😄", label: "Great" },
];
