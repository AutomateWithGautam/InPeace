"use client";

import { useMemo, useState } from "react";
import { MOODS } from "@/lib/moodDay";
import { tagByKey } from "@/lib/checkinTags";
import { Panel, display } from "./ui";

const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

function Stat({ label, value, prev, suffix = "/5", bg }) {
  const delta = value != null && prev != null ? value - prev : null;
  return (
    <div className={`rounded-2xl p-4 ${bg}`}>
      <p className="text-xs font-medium text-[#1f2d27]/70">{label}</p>
      <p className={`${display.className} mt-1 text-3xl text-[#1f2d27]`}>
        {value != null ? value.toFixed(1) : "–"}
        <span className="text-sm text-[#1f2d27]/50">{value != null ? suffix : ""}</span>
      </p>
      <p className="mt-1 text-[11px] text-[#1f2d27]/70">
        {delta == null
          ? "Not enough check-ins yet"
          : Math.abs(delta) < 0.15
          ? "About the same as last week"
          : `${delta > 0 ? "▲" : "▼"} ${Math.abs(delta).toFixed(1)} vs last week`}
      </p>
    </div>
  );
}

// Plain-language patterns from the last 4 weeks (only when there's enough data to say something).
function findPatterns(entries) {
  const out = [];
  const withSleep = entries.filter((e) => e.sleep);
  const good = withSleep.filter((e) => e.sleep >= 4).map((e) => e.mood);
  const poor = withSleep.filter((e) => e.sleep <= 2).map((e) => e.mood);
  if (good.length >= 2 && poor.length >= 2 && avg(good) - avg(poor) >= 0.5) {
    out.push({ emoji: "😴", text: `Your mood is ${(avg(good) - avg(poor)).toFixed(1)} points higher after a good night's sleep.` });
  }
  const tagged = {};
  for (const e of entries) for (const t of e.tags || []) (tagged[t] ||= []).push(e.mood);
  const overall = avg(entries.map((e) => e.mood));
  const diffs = Object.entries(tagged)
    .filter(([, ms]) => ms.length >= 2)
    .map(([k, ms]) => ({ k, d: avg(ms) - overall }))
    .filter((x) => Math.abs(x.d) >= 0.5)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d))
    .slice(0, 2);
  for (const { k, d } of diffs) {
    const t = tagByKey[k];
    if (!t) continue;
    out.push({
      emoji: t.emoji,
      text:
        d > 0
          ? `Days with ${t.label.toLowerCase()} tend to feel better than your average.`
          : `Days with ${t.label.toLowerCase()} on your mind tend to feel heavier. Worth bringing up in your next session.`,
    });
  }
  return out;
}

export default function InsightsPanel({ days, entries, hasTherapist, shareCheckins, onShareChange }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const { week, last, topTags, patterns } = useMemo(() => {
    const thisWeek = new Set(days.slice(-7));
    const prevWeek = new Set(days.slice(-14, -7));
    const w = entries.filter((e) => thisWeek.has(e.day));
    const l = entries.filter((e) => prevWeek.has(e.day));
    const pick = (list, k) => avg(list.filter((e) => e[k]).map((e) => e[k]));
    const counts = {};
    for (const e of w) for (const t of e.tags || []) counts[t] = (counts[t] || 0) + 1;
    return {
      week: { mood: pick(w, "mood"), sleep: pick(w, "sleep"), energy: pick(w, "energy"), n: w.length },
      last: { mood: pick(l, "mood"), sleep: pick(l, "sleep"), energy: pick(l, "energy") },
      topTags: Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4),
      patterns: findPatterns(entries),
    };
  }, [days, entries]);

  const toggleShare = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/me/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shareCheckins: !shareCheckins }),
      });
      if (!res.ok) throw new Error();
      onShareChange((await res.json()).shareCheckins);
    } catch {
      setError("Couldn't update that. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const moodWord = week.mood ? MOODS[Math.round(week.mood) - 1] : null;

  return (
    <Panel
      id="insights"
      title="This week's insights"
      action={
        <span className="rounded-full bg-[#f6f4ee] px-3 py-1.5 text-xs font-medium text-[#24382e]">
          {week.n} of 7 days checked in
        </span>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={`Mood ${moodWord ? moodWord.emoji : ""}`} value={week.mood} prev={last.mood} bg="bg-[#e7efe0]" />
        <Stat label="Sleep 😴" value={week.sleep} prev={last.sleep} bg="bg-[#ece9fb]" />
        <Stat label="Energy ⚡" value={week.energy} prev={last.energy} bg="bg-[#fde7d6]" />
      </div>

      {topTags.length > 0 && (
        <div className="mt-5">
          <p className="text-xs font-medium text-[#5f6f68]">On your mind this week</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {topTags.map(([k, n]) => (
              <span key={k} className="rounded-full bg-[#f6f4ee] px-3 py-1.5 text-xs font-medium text-[#24382e]">
                {tagByKey[k]?.emoji} {tagByKey[k]?.label || k} · {n}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 space-y-2">
        {patterns.length > 0 ? (
          patterns.map((p, i) => (
            <p key={i} className="flex gap-3 rounded-2xl bg-[#f6f4ee] px-4 py-3 text-sm leading-relaxed text-[#1f2d27]">
              <span aria-hidden>{p.emoji}</span>
              <span>{p.text}</span>
            </p>
          ))
        ) : (
          <p className="rounded-2xl bg-[#f6f4ee] px-4 py-3 text-sm text-[#5f6f68]">
            Add sleep, energy and a tag or two to your check-ins. After a couple of weeks we&apos;ll spot patterns for you here.
          </p>
        )}
      </div>

      {hasTherapist && (
        <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#24382e]/10 pt-4">
          <div>
            <p className="text-sm font-semibold text-[#1f2d27]">Share a summary with your therapist</p>
            <p className="text-xs text-[#5f6f68]">Averages and tags from the last 2 weeks. Your notes and reflections stay private.</p>
            {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={shareCheckins}
            aria-label="Share check-in summary with your therapist"
            disabled={saving}
            onClick={toggleShare}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${shareCheckins ? "bg-[#24382e]" : "bg-[#24382e]/20"} disabled:opacity-60`}
          >
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${shareCheckins ? "left-6" : "left-1"}`} />
          </button>
        </div>
      )}
    </Panel>
  );
}
