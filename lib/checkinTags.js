// Tags a client can attach to a daily check-in ("what's been on your mind?").
export const CHECKIN_TAGS = [
  { key: "work", label: "Work", emoji: "💼" },
  { key: "studies", label: "Studies", emoji: "📚" },
  { key: "family", label: "Family", emoji: "🏡" },
  { key: "relationship", label: "Relationship", emoji: "💞" },
  { key: "friends", label: "Friends", emoji: "🫂" },
  { key: "health", label: "Health", emoji: "🩺" },
  { key: "money", label: "Money", emoji: "💰" },
  { key: "exercise", label: "Exercise", emoji: "🏃" },
  { key: "outdoors", label: "Time outside", emoji: "🌳" },
  { key: "screens", label: "Screen time", emoji: "📱" },
  { key: "lonely", label: "Lonely", emoji: "🌧️" },
  { key: "grateful", label: "Grateful", emoji: "🙏" },
];

const KEYS = new Set(CHECKIN_TAGS.map((t) => t.key));

export function cleanTags(input) {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.filter((t) => typeof t === "string" && KEYS.has(t)))].slice(0, 6);
}

export const tagByKey = Object.fromEntries(CHECKIN_TAGS.map((t) => [t.key, t]));

const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/**
 * Summary of check-ins for a window (used for the therapist share and insights).
 * Never includes the private note text.
 */
export function summarizeCheckins(entries) {
  const tagCounts = {};
  for (const e of entries) for (const t of e.tags || []) tagCounts[t] = (tagCounts[t] || 0) + 1;
  const round = (n) => (n == null ? null : Math.round(n * 10) / 10);
  return {
    count: entries.length,
    mood: round(avg(entries.map((e) => e.mood))),
    sleep: round(avg(entries.filter((e) => e.sleep).map((e) => e.sleep))),
    energy: round(avg(entries.filter((e) => e.energy).map((e) => e.energy))),
    lowDays: entries.filter((e) => e.mood <= 2).length,
    topTags: Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([key, n]) => ({ key, label: tagByKey[key]?.label || key, n })),
  };
}
