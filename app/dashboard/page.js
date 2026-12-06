"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import config from "@/config";
import { MOODS, dayKey } from "@/lib/moodDay";
import { CHECKIN_TAGS } from "@/lib/checkinTags";
import { Icon, Panel, display } from "@/components/dashboard/ui";
import HabitsPanel from "@/components/dashboard/HabitsPanel";
import InsightsPanel from "@/components/dashboard/InsightsPanel";
import CompanionCard from "@/components/dashboard/CompanionCard";
import CompanionWidget, { openCompanion } from "@/components/dashboard/CompanionWidget";
import ProfileMenu from "@/components/dashboard/ProfileMenu";


const CRISIS_LINE = { name: "Tele-MANAS", number: "14416" }; // India
const HELPLINE_URL = "https://findahelpline.com"; // everywhere else

// Colours used outside Tailwind classes (SVG strokes).
const C = {
  forest: "#24382e",
};

const todayLong = () =>
  new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date());

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

function dayLabel(day, style = "narrow") {
  const [y, m, d] = day.split("-").map(Number);
  // Format in UTC so the weekday is right in every time zone (not only India).
  return new Intl.DateTimeFormat("en-IN", { weekday: style, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d, 6)));
}

/* ───────────────────────── Icons ───────────────────────── */


const NAV = [
  { href: "#today", label: "Today", icon: Icon.sun },
  { href: "#habits", label: "Habits", icon: Icon.flame },
  { action: "companion", label: "Companion", icon: Icon.sparkle },
  { href: "#journey", label: "Journey", icon: Icon.chart },
  { href: "#sessions", label: "Sessions", icon: Icon.chat },
  { href: "#community", label: "Community", icon: Icon.people },
  { href: "#plan", label: "Plan", icon: Icon.card },
];

/* ─────────────────────── Building blocks ─────────────────────── */


function ProgressRing({ value, total, size = 112 }) {
  const r = size / 2 - 9;
  const circ = 2 * Math.PI * r;
  const pct = total ? value / total : 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(36,56,46,0.10)" strokeWidth="9" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={C.forest}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`${display.className} text-3xl leading-none text-[#1f2d27]`}>
          {value}/{total}
        </span>
        <span className="mt-1 text-[11px] font-medium text-[#5f6f68]">done today</span>
      </div>
    </div>
  );
}

/* ─────────────────────── Ritual steps ─────────────────────── */

function ScalePicker({ label, low, high, value, onChange, icons }) {
  return (
    <div>
      <p className="text-xs font-medium text-[#5f6f68]">{label}</p>
      <div className="mt-2 flex gap-1.5" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} of 5`}
            onClick={() => onChange(value === n ? null : n)}
            className={`flex h-10 flex-1 items-center justify-center rounded-xl text-base transition ${
              value === n ? "bg-white shadow ring-2 ring-[#24382e]" : value && n < value ? "bg-[#e7efe0]" : "bg-white/60 hover:bg-white"
            }`}
          >
            <span aria-hidden>{icons[n - 1]}</span>
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-[#5f6f68]/80">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}

function MoodStep({ today, onSaved }) {
  const [mood, setMood] = useState(today?.mood || null);
  const [note, setNote] = useState(today?.note || "");
  const [sleep, setSleep] = useState(today?.sleep || null);
  const [energy, setEnergy] = useState(today?.energy || null);
  const [tags, setTags] = useState(today?.tags || []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    if (!mood) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/me/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, note, sleep, energy, tags }),
      });
      if (!res.ok) throw new Error();
      onSaved(await res.json());
    } catch {
      setError("Couldn't save that. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <p className={`${display.className} text-2xl text-[#1f2d27]`}>How are you feeling right now?</p>
      <div className="mt-4 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Mood">
        {MOODS.map((m) => {
          const selected = mood === m.value;
          return (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setMood(m.value)}
              className={`flex flex-col items-center gap-1 rounded-2xl px-1 py-3 transition ${
                selected ? "bg-white shadow-md ring-2 ring-[#24382e]" : "bg-white/60 hover:bg-white"
              }`}
            >
              <span className={`text-2xl transition sm:text-3xl ${selected ? "scale-110" : ""}`} aria-hidden>{m.emoji}</span>
              <span className="text-[11px] font-medium text-[#3c4b44] sm:text-xs">{m.label}</span>
            </button>
          );
        })}
      </div>
      {mood && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <ScalePicker label="How did you sleep?" low="Badly" high="Deeply" value={sleep} onChange={setSleep} icons={["😵", "🥱", "😐", "🙂", "😴"]} />
            <ScalePicker label="Energy right now" low="Drained" high="Buzzing" value={energy} onChange={setEnergy} icons={["🪫", "🔋", "⚡", "⚡", "🚀"]} />
          </div>
          <p className="mt-5 text-xs font-medium text-[#5f6f68]">What&apos;s been on your mind? <span className="text-[#5f6f68]/70">(pick any)</span></p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CHECKIN_TAGS.map((t) => {
              const on = tags.includes(t.key);
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTags((prev) => (on ? prev.filter((k) => k !== t.key) : [...prev, t.key].slice(0, 6)))}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    on ? "bg-[#24382e] text-white" : "bg-white/70 text-[#3c4b44] ring-1 ring-[#24382e]/10 hover:bg-white"
                  }`}
                >
                  <span aria-hidden>{t.emoji}</span> {t.label}
                </button>
              );
            })}
          </div>
          <textarea
            rows={2}
            maxLength={280}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Anything on your mind? (optional, private to you)"
            aria-label="Note"
            className="mt-4 w-full resize-none rounded-2xl border-0 bg-white/80 px-4 py-3 text-sm text-[#1f2d27] outline-none ring-1 ring-[#24382e]/10 focus:bg-white focus:ring-[#24382e]/40"
          />
          <div className="mt-3 flex justify-end">
            <button
              onClick={save}
              disabled={saving}
              className="rounded-full bg-[#24382e] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1a2a22] disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save check-in"}
            </button>
          </div>
        </>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}

// One minute of paced breathing: in 4s, hold 4s, out 6s (×4 ≈ 56s).
const PHASES = [
  { label: "Breathe in", secs: 4, scale: 1 },
  { label: "Hold", secs: 4, scale: 1 },
  { label: "Breathe out", secs: 6, scale: 0.55 },
];
const ROUNDS = 4;

function BreatheStep({ done, onDone }) {
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0); // index across all rounds
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const timer = useRef(null);
  const total = PHASES.length * ROUNDS;
  const phase = PHASES[step % PHASES.length];

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!running) return;
    if (step >= total) {
      setRunning(false);
      (async () => {
        setSaving(true);
        setSaveError("");
        try {
          const res = await fetch("/api/me/ritual", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ step: "breathe" }),
          });
          if (!res.ok) throw new Error();
          onDone(await res.json());
        } catch {
          setSaveError("Nicely done. We couldn't save it just now, so try the breath again later to mark it.");
        } finally {
          setSaving(false);
        }
      })();
      return;
    }
    timer.current = setTimeout(() => setStep((s) => s + 1), PHASES[step % PHASES.length].secs * 1000);
    return () => clearTimeout(timer.current);
  }, [running, step, total, onDone]);

  const start = () => {
    setStep(0);
    setRunning(true);
  };

  const scale = running ? (step % PHASES.length === 2 ? 0.55 : 1) : 0.7;
  const duration = running ? phase.secs : 0.6;

  return (
    <div className="flex flex-col items-center text-center">
      <p className={`${display.className} text-2xl text-[#1f2d27]`}>One calm minute</p>
      <p className="mt-1 max-w-sm text-sm text-[#5f6f68]">Follow the circle. In for 4, hold for 4, out for 6.</p>
      <div className="relative my-6 flex h-48 w-48 items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-[#9cb88a]/20" />
        <div
          className="h-full w-full rounded-full bg-gradient-to-br from-[#b9cfa8] to-[#6f9a6a] shadow-[0_20px_50px_-20px_rgba(36,56,46,0.6)]"
          style={{ transform: `scale(${scale})`, transition: `transform ${duration}s ease-in-out` }}
        />
        <span className="absolute text-base font-semibold text-white drop-shadow">
          {running ? phase.label : done ? "Done" : "Ready"}
        </span>
      </div>
      {running ? (
        <>
          <div className="h-1.5 w-48 overflow-hidden rounded-full bg-[#24382e]/10">
            <div className="h-full rounded-full bg-[#24382e] transition-all" style={{ width: `${(step / total) * 100}%` }} />
          </div>
          <button onClick={() => setRunning(false)} className="mt-3 text-sm text-[#5f6f68] underline-offset-4 hover:underline">
            Stop
          </button>
        </>
      ) : (
        <button
          onClick={start}
          disabled={saving}
          className="rounded-full bg-[#24382e] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1a2a22] disabled:opacity-60"
        >
          {saving ? "Saving…" : done ? "Breathe again" : "Start"}
        </button>
      )}
      {saveError && !running && <p className="mt-3 max-w-sm text-sm text-red-700" role="alert">{saveError}</p>}
    </div>
  );
}

function ReflectStep({ prompt, initial, onDone }) {
  const [text, setText] = useState(initial || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    if (!text.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/me/ritual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "reflect", text }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error);
      onDone(json);
    } catch (e) {
      setError(e.message || "Couldn't save that. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5f6f68]">Today&apos;s question</p>
      <p className={`${display.className} mt-1 text-2xl leading-snug text-[#1f2d27]`}>{prompt}</p>
      <textarea
        rows={3}
        maxLength={500}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="A sentence or two is plenty"
        aria-label="Your reflection"
        className="mt-4 w-full resize-none rounded-2xl border-0 bg-white/80 px-4 py-3 text-sm text-[#1f2d27] outline-none ring-1 ring-[#24382e]/10 focus:bg-white focus:ring-[#24382e]/40"
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-[#5f6f68]">Private to you. Your therapist doesn&apos;t see this.</span>
        <button
          onClick={save}
          disabled={saving || !text.trim()}
          className="rounded-full bg-[#24382e] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1a2a22] disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}

function RitualCard({ todayMood, ritual, onMoodSaved, onRitualSaved }) {
  const steps = [
    { id: "mood", title: "Check in", sub: "How you feel, in one tap", icon: Icon.heart, done: Boolean(todayMood) },
    { id: "breathe", title: "Breathe", sub: "One calm minute", icon: Icon.wind, done: ritual.breathed },
    { id: "reflect", title: "Reflect", sub: "One gentle question", icon: Icon.pen, done: Boolean(ritual.reflection) },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const firstOpen = steps.find((s) => !s.done)?.id || null;
  const [open, setOpen] = useState(firstOpen);
  const allDone = doneCount === steps.length;

  // Once a step is finished, open the next one that isn't done yet.
  const advance = (finished) => {
    const next = steps.find((st) => st.id !== finished && !st.done);
    setOpen(next ? next.id : null);
  };

  return (
    <section id="today" className="scroll-mt-20 lg:scroll-mt-6 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#e7efe0] via-[#eef3e8] to-[#f6f4ee] p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-sm">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-[#24382e]">
            {Icon.leaf("h-3.5 w-3.5")} Today&apos;s ritual
          </p>
          <h2 className={`${display.className} mt-3 text-[1.9rem] leading-tight text-[#1f2d27]`}>
            {allDone ? "Beautifully done." : "Three small steps, about three minutes."}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5f6f68]">
            {allDone
              ? "You made time for yourself today. Come back tomorrow for a new question and a new note."
              : "Finish all three to unlock today's kind note."}
          </p>
        </div>
        <ProgressRing value={doneCount} total={steps.length} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {steps.map((s) => {
          const active = open === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setOpen(active ? null : s.id)}
              aria-expanded={active}
              className={`group flex items-center gap-3 rounded-2xl p-3.5 text-left transition ${
                active ? "bg-[#24382e] text-white shadow-lg" : "bg-white/75 text-[#1f2d27] hover:bg-white"
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  s.done ? "bg-[#9cb88a] text-white" : active ? "bg-white/15 text-white" : "bg-[#e7efe0] text-[#24382e]"
                }`}
              >
                {s.done ? Icon.check() : s.icon()}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{s.title}</span>
                <span className={`block truncate text-xs ${active ? "text-white/70" : "text-[#5f6f68]"}`}>
                  {s.done ? "Done today" : s.sub}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {open && (
        <div className="mt-4 rounded-3xl bg-white/55 p-5 backdrop-blur-sm sm:p-6">
          {open === "mood" && (
            <MoodStep
              today={todayMood}
              onSaved={(entry) => {
                onMoodSaved(entry);
                advance("mood");
              }}
            />
          )}
          {open === "breathe" && (
            <BreatheStep
              done={ritual.breathed}
              onDone={(r) => {
                onRitualSaved(r);
                advance("breathe");
              }}
            />
          )}
          {open === "reflect" && (
            <ReflectStep
              prompt={ritual.prompt}
              initial={ritual.reflection}
              onDone={(r) => {
                onRitualSaved(r);
                advance("reflect");
              }}
            />
          )}
        </div>
      )}

      {allDone && (
        <div className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#8d82df] to-[#6f63c9] p-6 text-white">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" aria-hidden />
          <div className="pointer-events-none absolute -bottom-12 right-16 h-28 w-28 rounded-full bg-white/10" aria-hidden />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Today&apos;s kind note</p>
          <p className={`${display.className} relative mt-2 max-w-xl text-2xl leading-snug`}>{ritual.kindNote}</p>
          {todayMood && (
            <p className="relative mt-3 text-sm text-white/75">
              You felt {MOODS[todayMood.mood - 1]?.label.toLowerCase()} {MOODS[todayMood.mood - 1]?.emoji}
              {ritual.reflection ? ` · you wrote: “${ritual.reflection.slice(0, 90)}${ritual.reflection.length > 90 ? "…" : ""}”` : ""}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function SupportNudge({ therapist, plan }) {
  const left = plan ? Math.max(plan.sessionsTotal - plan.sessionsUsed, 0) : 0;
  return (
    <section className="rounded-[28px] border border-amber-200/70 bg-amber-50 p-6">
      <p className={`${display.className} text-xl text-amber-950`}>Rough day? You don&apos;t have to carry it alone.</p>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-amber-950/85">
        {therapist?.calendly && left > 0 && plan?.bookingId && (
          <li>
            Book a session with {therapist.name.split(" ")[0]}:{" "}
            {/* Through our page, so the session counts against the plan. */}
            <Link href={`/booking-success?bookingId=${plan.bookingId}&from=dashboard`} className="font-semibold underline">
              see open slots
            </Link>
          </li>
        )}
        <li>The one-minute breath above can help take the edge off.</li>
        <li>
          If you feel unsafe or are thinking about hurting yourself, call your local emergency number. In India, call{" "}
          <a href={`tel:${CRISIS_LINE.number}`} className="font-semibold underline">
            {CRISIS_LINE.name} {CRISIS_LINE.number}
          </a>{" "}
          (free, 24×7); elsewhere, find a free helpline at{" "}
          <a href={HELPLINE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            findahelpline.com
          </a>
          .
        </li>
      </ul>
    </section>
  );
}

/* ─────────────────────── Therapist & sessions ─────────────────────── */

// The booking flow (therapist-selection → confirm-booking) reads the plan, email and
// phone from sessionStorage, normally filled by the questionnaire. A signed-in client
// coming from the dashboard skips it, so seed those from their account.
function prepareTherapistSelection(user) {
  try {
    if (!sessionStorage.getItem("selectedPriceId")) {
      const starter = config.stripe.plans.find((p) => p.name === "Starter Care");
      if (starter) sessionStorage.setItem("selectedPriceId", starter.priceId);
    }
    const raw = sessionStorage.getItem("questionnaireAnswers");
    const answers = raw ? JSON.parse(raw) : {};
    if (!answers.email && user?.email) answers.email = user.email;
    if (!answers.phone && user?.phone) {
      // Stored phones already include the country code.
      answers.phone = user.phone;
      sessionStorage.setItem("phoneCode", "");
    }
    sessionStorage.setItem("questionnaireAnswers", JSON.stringify(answers));
  } catch {
    /* storage blocked: confirm-booking will ask them to fill the intake form */
  }
}

// Shows it's working straight away: the therapist list can take a moment to load.
function FindTherapistButton({ user }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    router.prefetch("/therapist-selection");
  }, [router]);
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        prepareTherapistSelection(user);
        startTransition(() => router.push("/therapist-selection"));
      }}
      className="relative z-[1] mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#24382e] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1a2a22] disabled:cursor-wait disabled:opacity-80"
    >
      {pending ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden />
          Opening…
        </>
      ) : (
        <>Find a therapist {Icon.arrow()}</>
      )}
    </button>
  );
}

const HOMEWORK_OPTIONS = [
  { key: "done", label: "Done", emoji: "✅" },
  { key: "tried", label: "Tried some", emoji: "🌓" },
  { key: "not_yet", label: "Not yet", emoji: "⏳" },
];

function HomeworkCheck({ note, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = async (status) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/me/homework", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId: note.id, status }),
      });
      if (!res.ok) throw new Error();
      onSaved(note.id, status);
    } catch {
      setError("Couldn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-3">
      <p className="text-[11px] text-[#5f6f68]">How did it go? Your therapist will see this.</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {HOMEWORK_OPTIONS.map((o) => (
          <button
            key={o.key}
            type="button"
            disabled={busy}
            aria-pressed={note.homeworkStatus === o.key}
            onClick={() => save(o.key)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition disabled:opacity-60 ${
              note.homeworkStatus === o.key ? "bg-[#24382e] text-white" : "bg-[#f6f4ee] text-[#24382e] hover:bg-[#e7efe0]"
            }`}
          >
            <span aria-hidden>{o.emoji}</span> {o.label}
          </button>
        ))}
      </div>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

function TherapistCard({ therapist, plan, user, latestNote, onHomework }) {
  // Paid sessions left, but the therapist was removed: don't send them to buy again.
  if (!therapist && plan && plan.sessionsTotal - plan.sessionsUsed > 0) {
    return (
      <Panel id="sessions" title="Your therapist" className="flex flex-col">
        <div className="flex flex-1 flex-col items-center justify-center rounded-3xl bg-[#f6f4ee] px-5 py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e7efe0] text-[#24382e]">{Icon.chat("h-6 w-6")}</span>
          <p className="mt-4 font-semibold text-[#1f2d27]">Your therapist is no longer available</p>
          <p className="mt-1 text-sm text-[#5f6f68]">
            You still have a paid session. We&apos;ll email you to arrange another therapist or a refund. Questions?{" "}
            <a href={`mailto:${config.resend.supportEmail}`} className="font-medium text-[#24382e] underline underline-offset-2">
              {config.resend.supportEmail}
            </a>
          </p>
        </div>
      </Panel>
    );
  }
  if (!therapist) {
    return (
      <Panel id="sessions" title="Your therapist" className="flex flex-col">
        <div className="flex flex-1 flex-col items-center justify-center rounded-3xl bg-[#f6f4ee] px-5 py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e7efe0] text-[#24382e]">{Icon.chat("h-6 w-6")}</span>
          <p className="mt-4 font-semibold text-[#1f2d27]">Talk to someone who gets it</p>
          <p className="mt-1 text-sm text-[#5f6f68]">40-minute private sessions on Google Meet, with a licensed therapist.</p>
          <FindTherapistButton user={user} />
        </div>
      </Panel>
    );
  }

  const left = plan ? Math.max(plan.sessionsTotal - plan.sessionsUsed, 0) : 0;

  return (
    <Panel id="sessions" title="Your therapist" className="flex flex-col">
      <div className="flex items-center gap-4">
        {therapist.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={therapist.photo} alt="" className="h-16 w-16 rounded-2xl object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e7efe0] text-xl font-semibold text-[#24382e]">
            {therapist.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-[#1f2d27]">{therapist.name}</p>
          {therapist.specialties.length > 0 && (
            <p className="truncate text-sm text-[#5f6f68]">{therapist.specialties.slice(0, 2).join(" · ")}</p>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-[#f6f4ee] p-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-[#5f6f68]">Sessions left</p>
            <p className={`${display.className} text-3xl text-[#1f2d27]`}>
              {left}
              <span className="text-base text-[#5f6f68]"> / {plan?.sessionsTotal || 0}</span>
            </p>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#24382e]">Google Meet · 40 min</span>
        </div>
        {plan?.sessionsTotal > 0 && (
          <div className="mt-3 flex gap-1.5">
            {Array.from({ length: plan.sessionsTotal }).map((_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < plan.sessionsUsed ? "bg-[#24382e]/20" : "bg-[#9cb88a]"}`} />
            ))}
          </div>
        )}
      </div>

      {plan?.awaitingFirstCharge && (
        <p className="mt-3 rounded-2xl bg-[#f6f4ee] px-4 py-2.5 text-[12.5px] leading-snug text-[#5f6f68]">
          Your other 2 sessions this month unlock once your first monthly payment goes through, usually within 2 days.
        </p>
      )}

      <div className="mt-4 rounded-2xl border border-dashed border-[#9cb88a] p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#24382e]/70">
          {latestNote?.homework ? "Your step for this week" : "Before your next session"}
        </p>
        <p className="mt-1 line-clamp-4 text-sm leading-relaxed text-[#1f2d27]">
          {latestNote?.homework || "Jot down one or two things you'd like to talk about. Your daily reflections are a good place to start."}
        </p>
        {latestNote?.homework && <HomeworkCheck note={latestNote} onSaved={onHomework} />}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        {left > 0 && therapist.calendly && plan?.bookingId ? (
          // Scheduled through our page so the session is counted against the plan.
          <Link
            href={`/booking-success?bookingId=${plan.bookingId}&from=dashboard`}
            className="inline-flex items-center gap-2 rounded-full bg-[#24382e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a2a22]"
          >
            {plan.needsScheduling ? "Pick your session time" : "Book next session"} {Icon.arrow()}
          </Link>
        ) : left > 0 ? (
          // Paid sessions left but no booking link right now: never push them to buy again.
          <p className="text-sm text-[#5f6f68]">
            {therapist.name.split(" ")[0]} hasn&apos;t opened online booking yet. We&apos;ll email you to set a time.
          </p>
        ) : (
          <Link
            href="/#pricing"
            className="inline-flex items-center gap-2 rounded-full bg-[#24382e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a2a22]"
          >
            Book more sessions {Icon.arrow()}
          </Link>
        )}
        <Link href={`/therapist-profile/${therapist.id}`} className="rounded-full px-4 py-2.5 text-sm font-medium text-[#24382e] hover:bg-[#f6f4ee]">
          View profile
        </Link>
      </div>
    </Panel>
  );
}

/** Paid, but no time picked yet: the most important thing on the dashboard until it's done. */
function PickTimeCard({ therapist, plan }) {
  if (!plan?.needsScheduling || !plan.bookingId || !therapist?.calendly) return null;
  const first = therapist?.name?.split(" ")[0] || "your therapist";
  return (
    <div className="flex flex-col gap-4 rounded-[28px] bg-[#24382e] p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <div className="min-w-0">
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#cfe0c3]">One step left</p>
        <p className={`${display.className} mt-1 text-2xl leading-tight`}>Pick your session time</p>
        <p className="mt-1 text-sm text-white/75">
          Your {plan.planName} is paid. Choose a time with {first} and you&apos;ll get a Google Meet invite by email.
        </p>
      </div>
      <Link
        href={`/booking-success?bookingId=${plan.bookingId}&from=dashboard`}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#24382e] transition hover:bg-[#e7efe0]"
      >
        Pick a time {Icon.arrow()}
      </Link>
    </div>
  );
}

function SessionNotes({ notes }) {
  if (!notes.length) {
    return (
      <Panel title="Session notes">
        <div className="rounded-3xl bg-[#f6f4ee] p-5">
          <p className="text-sm leading-relaxed text-[#5f6f68]">
            After each session, your therapist&apos;s summary and the small steps to try before you meet again will show up here.
          </p>
        </div>
      </Panel>
    );
  }

  const [latest, ...older] = notes;
  return (
    <Panel title="Session notes">
      <p className="text-xs text-[#5f6f68]">
        {formatDate(latest.sessionDate)}
        {latest.therapistName ? ` · ${latest.therapistName}` : ""}
      </p>
      {latest.summary && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#1f2d27]">{latest.summary}</p>}
      {latest.homework && (
        <div className="mt-4 rounded-2xl bg-[#e7efe0] p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#24382e]/70">Try this before next time</p>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#1f2d27]">{latest.homework}</p>
        </div>
      )}
      {older.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium text-[#24382e]">Earlier sessions ({older.length})</summary>
          <ul className="mt-3 space-y-3">
            {older.map((n) => (
              <li key={n.id} className="border-l-2 border-[#9cb88a] pl-3">
                <p className="text-xs text-[#5f6f68]">{formatDate(n.sessionDate)}</p>
                {n.summary && <p className="mt-1 whitespace-pre-line text-[#3c4b44]">{n.summary}</p>}
                {n.homework && (
                  <p className="mt-1 whitespace-pre-line text-[#3c4b44]">
                    <strong>Try:</strong> {n.homework}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
    </Panel>
  );
}

/* ─────────────────────── Tiles ─────────────────────── */

function Tile({ id, bg, title, icon, value, unit, children, href, external, arrowLabel }) {
  return (
    <section id={id} className={`relative flex min-h-[230px] scroll-mt-20 lg:scroll-mt-6 flex-col overflow-hidden rounded-[28px] p-5 text-white ${bg}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="opacity-80">{icon}</span>
      </div>
      <div className="mt-4 flex-1">{children}</div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className={`${display.className} text-[2.6rem] leading-none`}>
          {value}
          {unit && <span className="ml-1 text-xl opacity-80">{unit}</span>}
        </p>
        {href &&
          (external ? (
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={arrowLabel} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#24382e] transition hover:scale-105">
              {Icon.arrow()}
            </a>
          ) : (
            <Link href={href} aria-label={arrowLabel} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#24382e] transition hover:scale-105">
              {Icon.arrow()}
            </Link>
          ))}
      </div>
    </section>
  );
}

function ShowedUpTile({ days, activeDays }) {
  const last7 = days.slice(-7);
  const count = last7.filter((d) => activeDays.has(d)).length;
  return (
    <Tile id="journey" bg="bg-[#8fae7d]" title="Days you showed up" icon={Icon.sun()} value={count} unit="/ 7 days" href="#mood" arrowLabel="See your mood journey">
      <div className="flex h-24 items-end gap-2">
        {last7.map((d) => {
          const on = activeDays.has(d);
          return (
            <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <div className={`w-full rounded-full ${on ? "h-[78%] bg-white" : "h-[22%] bg-white/30"}`} />
              <span className="text-[10px] opacity-80">{dayLabel(d)}</span>
            </div>
          );
        })}
      </div>
    </Tile>
  );
}

function JourneyTile({ days, activity }) {
  const shades = ["bg-white/25", "bg-white/55", "bg-white/80", "bg-white"];
  return (
    <Tile bg="bg-[#ec8a4b]" title="Your 4-week journey" icon={Icon.leaf("h-5 w-5")} value={days.filter((d) => activity[d] > 0).length} unit="/ 28 days" href="#today" arrowLabel="Go to today's ritual">
      <div className="grid grid-cols-7 gap-1.5" role="img" aria-label="Ritual steps done per day over the last four weeks">
        {days.map((d) => (
          <span key={d} title={`${d}: ${activity[d] || 0} of 3 steps`} className={`aspect-square rounded-full ${shades[Math.min(activity[d] || 0, 3)]}`} />
        ))}
      </div>
    </Tile>
  );
}

function SessionsTile({ plan, sessionsCompleted }) {
  const total = plan?.sessionsTotal || 0;
  const used = plan?.sessionsUsed || 0;
  return (
    <Tile bg="bg-[#8d82df]" title="Therapy sessions" icon={Icon.chat()} value={sessionsCompleted} unit="booked" href="#sessions" arrowLabel="Go to your therapist">
      {total ? (
        <div className="space-y-2">
          {Array.from({ length: Math.min(total, 3) }).map((_, i) => {
            const usedUp = i < used;
            return (
              <div key={i} className={`flex h-8 items-center justify-between rounded-full px-3 text-xs font-medium ${usedUp ? "bg-white/25 text-white/80" : "bg-white/90 text-[#5b50b5]"}`}>
                <span>Session {i + 1}</span>
                <span>{usedUp ? "Booked" : "Available"}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className={`${display.className} text-xl leading-snug text-white/95`}>Your sessions will show up here once you book.</p>
      )}
    </Tile>
  );
}

function CommunityTile({ hasCommunity, inviteUrl }) {
  return (
    <Tile
      id="community"
      bg="bg-[#4a3a2c]"
      title="Community"
      icon={Icon.people()}
      value={hasCommunity ? "You're in" : "Join us"}
      href={hasCommunity ? inviteUrl || null : "/#pricing"}
      external={Boolean(hasCommunity && inviteUrl)}
      arrowLabel={hasCommunity ? "Open the community" : "See community plans"}
    >
      <p className={`${display.className} text-xl leading-snug text-white/95`}>
        {hasCommunity ? "People who get it, whenever you need them." : "Talk to people going through the same thing."}
      </p>
      <ul className="mt-3 space-y-1.5 text-xs text-white/80">
        <li className="flex items-center gap-2">{Icon.check("h-3.5 w-3.5")} Anonymous nicknames</li>
        <li className="flex items-center gap-2">{Icon.check("h-3.5 w-3.5")} Moderated and kind</li>
      </ul>
    </Tile>
  );
}

/* ─────────────────────── Mood curve ─────────────────────── */

// Smooth path through points (Catmull-Rom → cubic Bézier).
function smoothPath(pts) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

const RANGES = [
  { id: 7, label: "1 week" },
  { id: 14, label: "2 weeks" },
  { id: 28, label: "4 weeks" },
];

function MoodCurve({ days: allDays, entries }) {
  const [range, setRange] = useState(14);
  const days = allDays.slice(-range);
  const byDay = useMemo(() => Object.fromEntries(entries.map((e) => [e.day, e])), [entries]);
  const W = 640;
  const H = 220;
  const padX = 18;
  const padY = 22;
  const x = (i) => padX + (i * (W - padX * 2)) / Math.max(days.length - 1, 1);
  const y = (mood) => padY + ((5 - mood) * (H - padY * 2)) / 4;
  const pts = days.map((d, i) => (byDay[d] ? [x(i), y(byDay[d].mood)] : null)).filter(Boolean);
  const line = smoothPath(pts);
  const area = pts.length > 1 ? `${line} L ${pts[pts.length - 1][0]} ${H} L ${pts[0][0]} ${H} Z` : "";
  const inRange = days.map((d) => byDay[d]).filter(Boolean);
  const avg = inRange.length ? inRange.reduce((s, e) => s + e.mood, 0) / inRange.length : null;
  const avgMood = avg ? MOODS[Math.round(avg) - 1] : null;

  return (
    <Panel
      id="mood"
      title="Your mood journey"
      action={
        avgMood && (
          <span className="rounded-full bg-[#f6f4ee] px-3 py-1.5 text-xs font-medium text-[#24382e]">
            Mostly {avgMood.label.toLowerCase()} {avgMood.emoji}
          </span>
        )
      }
    >
      {pts.length > 0 ? (
        <div className="relative">
          <div className="absolute left-0 top-0 flex h-[220px] flex-col justify-between py-[14px] text-base" aria-hidden>
            {[...MOODS].reverse().map((m) => (
              <span key={m.value} className="leading-none opacity-70">{m.emoji}</span>
            ))}
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="ml-7 h-[220px] w-[calc(100%-1.75rem)]" preserveAspectRatio="none" role="img" aria-label={`Mood over the last ${days.length} days`}>
            <defs>
              <linearGradient id="moodFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#9cb88a" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#9cb88a" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[1, 2, 3, 4, 5].map((m) => (
              <line key={m} x1="0" x2={W} y1={y(m)} y2={y(m)} stroke="#1f2d27" strokeOpacity="0.07" strokeDasharray="4 6" />
            ))}
            {area && <path d={area} fill="url(#moodFill)" />}
            {line && <path d={line} fill="none" stroke="#24382e" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
            {pts.map(([px, py], i) => (
              <circle key={i} cx={px} cy={py} r="4.5" fill="#fff" stroke="#24382e" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <div className="ml-7 mt-2 flex justify-between text-[10px] text-[#5f6f68]">
            <span>{dayLabel(days[0], "short")}</span>
            <span>Today</span>
          </div>
        </div>
      ) : (
        <div className="flex h-[220px] items-center justify-center rounded-3xl bg-[#f6f4ee] px-6 text-center text-sm text-[#5f6f68]">
          Check in each day and your mood curve will grow here.
        </div>
      )}
      <div className="mt-5 flex rounded-full bg-[#f6f4ee] p-1" role="tablist" aria-label="Time range">
        {RANGES.map((r) => (
          <button
            key={r.id}
            role="tab"
            aria-selected={range === r.id}
            onClick={() => setRange(r.id)}
            className={`flex-1 rounded-full py-2 text-sm font-medium transition ${
              range === r.id ? "bg-[#24382e] text-white shadow" : "text-[#5f6f68] hover:text-[#1f2d27]"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
    </Panel>
  );
}

/* ─────────────────────── Plan ─────────────────────── */

function PlanCard({ subscription, onChanged }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endsOn = subscription.accessEndsAt
    ? new Date(subscription.accessEndsAt).toLocaleDateString("en-IN", { day: "numeric", month: "long" })
    : null;

  const cancel = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/me/subscription", { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Couldn't cancel. Please try again.");
        return;
      }
      setConfirming(false);
      await onChanged();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel id="plan" title="Your plan">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e7efe0] text-[#24382e]">{Icon.card()}</span>
        <div>
          <p className="font-semibold text-[#1f2d27]">{subscription.planName || "Monthly plan"}</p>
          <p className="text-sm text-[#5f6f68]">
            {subscription.paymentFailed
              ? "Last payment didn't go through · cancel to stop future charges"
              : subscription.canCancel
              ? "Renews monthly · cancel anytime"
              : `Cancelled · ${endsOn ? `access until ${endsOn}` : "access ended"}`}
          </p>
        </div>
      </div>
      {subscription.canCancel &&
        (!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="mt-4 text-sm font-medium text-[#5f6f68] underline underline-offset-4 hover:text-red-700"
          >
            Cancel plan
          </button>
        ) : (
          <div className="mt-4 rounded-2xl bg-red-50 p-4">
            <p className="text-sm text-[#1f2d27]">
              Cancel your plan? You won&apos;t be charged again, and you keep everything you&apos;ve paid for until your next
              billing date. If your first monthly payment hasn&apos;t been taken yet, access ends now.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={cancel}
                className="rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
              >
                {busy ? "Cancelling…" : "Yes, cancel"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirming(false)}
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#24382e] ring-1 ring-[#24382e]/25 hover:bg-[#f6f4ee]"
              >
                Keep my plan
              </button>
            </div>
          </div>
        ))}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
    </Panel>
  );
}

/* ─────────────────────── Page ─────────────────────── */

function Rail() {
  return (
    <aside className="sticky top-4 hidden h-[calc(100dvh-2rem)] w-[84px] shrink-0 flex-col items-center rounded-[28px] bg-[#24382e] py-6 text-white lg:flex">
      <Link href="/" aria-label={`${config.appName} home`} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#c9dcb9]">
        {Icon.leaf()}
      </Link>
      <nav className="mt-10 flex flex-col items-center gap-3" aria-label="Dashboard sections">
        {NAV.map((n) =>
          n.action === "companion" ? (
            <button key={n.label} type="button" onClick={openCompanion} title={n.label} className="group flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-white/60 transition hover:bg-white/10 hover:text-white">
              {n.icon()}
              <span className="text-[10px]">{n.label}</span>
            </button>
          ) : (
            <a key={n.href} href={n.href} title={n.label} className="group flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-white/60 transition hover:bg-white/10 hover:text-white">
              {n.icon()}
              <span className="text-[10px]">{n.label}</span>
            </a>
          )
        )}
      </nav>
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        title="Sign out"
        aria-label="Sign out"
        className="mt-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white/70 transition hover:bg-white/10 hover:text-white"
      >
        {Icon.out()}
      </button>
    </aside>
  );
}

/** Phones and tablets: the Rail is hidden, so the sections sit in a sticky, swipeable chip bar. */
function MobileNav() {
  const [active, setActive] = useState(NAV[0].href);
  const barRef = useRef(null);

  // Highlight the section being read: the last one whose top has passed just under the bar.
  // Sections sit side by side on wider screens, so order by position on the page, not by NAV.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const tops = NAV.filter((n) => n.href)
        .map((n) => ({ href: n.href, top: document.querySelector(n.href)?.getBoundingClientRect().top }))
        .filter((s) => s.top !== undefined)
        .sort((a, b) => a.top - b.top);
      if (!tops.length) return;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = tops.filter((s) => s.top <= 120);
      setActive((atBottom ? tops : passed).at(-1)?.href || tops[0].href);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Keep the active chip visible in the bar.
  useEffect(() => {
    barRef.current
      ?.querySelector(`[data-href="${active}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  const chip = "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition";
  return (
    <nav
      aria-label="Dashboard sections"
      className="sticky top-0 z-30 -mx-4 mb-5 border-b border-[#24382e]/[0.06] bg-[#fbfaf7]/95 backdrop-blur sm:-mx-6 lg:hidden"
    >
      <div ref={barRef} className="flex gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
        {NAV.map((n) =>
          n.action === "companion" ? (
            <button key={n.label} type="button" onClick={openCompanion} className={`${chip} bg-[#ece9fb] text-[#4b4396]`}>
              {n.icon("h-4 w-4")}
              {n.label}
            </button>
          ) : (
            <a
              key={n.href}
              href={n.href}
              data-href={n.href}
              onClick={() => setActive(n.href)}
              aria-current={active === n.href ? "location" : undefined}
              className={`${chip} ${active === n.href ? "bg-[#24382e] text-white" : "bg-[#24382e]/[0.06] text-[#24382e]"}`}
            >
              {n.icon("h-4 w-4")}
              {n.label}
            </a>
          )
        )}
      </div>
    </nav>
  );
}

function DashboardContent() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const openChat = searchParams.get("companion") === "open";

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Cashfree redirects here after a Community Care checkout; send failed payments to the retry page.
  useEffect(() => {
    if (!orderId) return;
    (async () => {
      try {
        const res = await fetch(`/api/cashfree/verify-order?order_id=${encodeURIComponent(orderId)}`);
        if (!res.ok) return;
        const v = await res.json();
        if (!v.paid && v.status !== "ACTIVE" && v.status !== "PENDING") {
          router.replace(`/payment-failed?order_id=${encodeURIComponent(orderId)}&plan=${encodeURIComponent("Community Care")}`);
        }
      } catch {
        /* show the dashboard anyway */
      }
    })();
  }, [orderId, router]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/me/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setData(await res.json());
      setError("");
    } catch {
      setError("We couldn't load your dashboard. Please refresh the page.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Left open overnight: when the member comes back on a new day, load the new day's ritual.
  const loadedDay = data?.ritual?.today;
  useEffect(() => {
    if (!loadedDay) return;
    const check = () => {
      if (document.visibilityState === "visible" && dayKey() !== loadedDay) load();
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [loadedDay, load]);

  const today = data?.ritual?.today;
  const todayMood = data?.moods.entries.find((e) => e.day === today) || null;

  const onCompanionUsage = useCallback(
    (access) =>
      setData((prev) =>
        prev?.companion
          ? { ...prev, companion: { ...prev.companion, started: true, used: access.used, remaining: access.remaining, limit: access.limit } }
          : prev
      ),
    []
  );

  // Saved just after midnight (India time) the server files it under the new day: reload.
  const onMoodSaved = (entry) => {
    if (entry?.day && entry.day !== data?.ritual?.today) return load();
    setData((prev) => ({
      ...prev,
      moods: { ...prev.moods, entries: prev.moods.entries.filter((e) => e.day !== entry.day).concat(entry) },
    }));
  };

  const onRitualSaved = (r) => {
    if (r?.day && r.day !== data?.ritual?.today) return load();
    setData((prev) => ({
      ...prev,
      ritual: {
        ...prev.ritual,
        breathed: r.breathed,
        reflection: r.reflection,
        days: prev.ritual.days.includes(r.day) ? prev.ritual.days : [...prev.ritual.days, r.day],
      },
    }));
  };

  const setHabits = (next) =>
    setData((prev) => ({ ...prev, habits: typeof next === "function" ? next(prev.habits) : next }));

  const onHomework = (noteId, status) =>
    setData((prev) => ({ ...prev, notes: prev.notes.map((n) => (n.id === noteId ? { ...n, homeworkStatus: status } : n)) }));

  const onShareChange = (shareCheckins) => setData((prev) => ({ ...prev, user: { ...prev.user, shareCheckins } }));

  // Steps done per day (mood check-in counts as one; breathing/reflection days add one).
  const activity = useMemo(() => {
    if (!data) return {};
    const a = {};
    for (const e of data.moods.entries) a[e.day] = (a[e.day] || 0) + 1;
    for (const d of data.ritual.days) a[d] = (a[d] || 0) + 1;
    if (today) a[today] = (todayMood ? 1 : 0) + (data.ritual.breathed ? 1 : 0) + (data.ritual.reflection ? 1 : 0);
    return a;
  }, [data, today, todayMood]);
  const activeDays = useMemo(() => new Set(Object.keys(activity).filter((d) => activity[d] > 0)), [activity]);

  const name = data?.user.name || session?.user?.name || "";
  const firstName = name.split(" ")[0] || null;
  // Until the session or the dashboard data arrives we don't know who this is: show placeholders, not "?".
  const identityReady = Boolean(data || session?.user);

  return (
    <div className="min-h-[100dvh] bg-[#e9eee6] lg:p-4">
      <div className="mx-auto flex max-w-[1400px] gap-4">
        <Rail />

        <div className="min-w-0 flex-1 bg-[#fbfaf7] px-4 pb-28 pt-5 sm:px-6 lg:rounded-[32px] lg:px-10 lg:pt-9">
          {/* Mobile top bar */}
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <Link href="/" className={`${display.className} flex items-center gap-2 text-xl font-semibold text-[#24382e]`}>
              {Icon.leaf("h-5 w-5")} {config.appName}
            </Link>
            <button onClick={() => signOut({ callbackUrl: "/" })} className="rounded-full px-3 py-1.5 text-sm text-[#5f6f68] hover:bg-[#e7efe0]">
              Sign out
            </button>
          </div>

          {data && <MobileNav />}

          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              {identityReady ? (
                <h1 className={`${display.className} text-[2rem] leading-tight text-[#1f2d27] sm:text-[2.6rem]`}>
                  {firstName ? `Hi, ${firstName}` : "Hi there"} <span aria-hidden>🌿</span>
                </h1>
              ) : (
                <div className="my-1.5 h-9 w-52 animate-pulse rounded-full bg-[#24382e]/[0.07] sm:h-11" aria-label="Loading" />
              )}
              <p className="mt-1 text-[#5f6f68]">{todayLong()} · This is your space. Take what you need today.</p>
            </div>
            {identityReady ? (
              <ProfileMenu name={name} email={data?.user.email || session?.user?.email} avatarUrl={session?.user?.image} />
            ) : (
              <div className="h-12 w-12 animate-pulse rounded-full bg-[#24382e]/[0.08]" aria-hidden />
            )}
          </header>

          {error && <p className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}

          {!data && !error && (
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              <div className="h-72 animate-pulse rounded-[28px] bg-[#24382e]/[0.05] lg:col-span-2" />
              <div className="h-72 animate-pulse rounded-[28px] bg-[#24382e]/[0.05]" />
              <div className="h-56 animate-pulse rounded-[28px] bg-[#24382e]/[0.05] lg:col-span-3" />
            </div>
          )}

          {data && (
            <div className="mt-8 space-y-5">
              <PickTimeCard therapist={data.therapist} plan={data.plan} />
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                  <RitualCard key={data.ritual.today} todayMood={todayMood} ritual={data.ritual} onMoodSaved={onMoodSaved} onRitualSaved={onRitualSaved} />
                  {todayMood && todayMood.mood <= 2 && <SupportNudge therapist={data.therapist} plan={data.plan} />}
                </div>
                <TherapistCard therapist={data.therapist} plan={data.plan} user={data.user} latestNote={data.notes[0]} onHomework={onHomework} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <ShowedUpTile days={data.moods.days} activeDays={activeDays} />
                <JourneyTile days={data.moods.days} activity={activity} />
                <SessionsTile plan={data.plan} sessionsCompleted={data.sessionsCompleted} />
                <CommunityTile hasCommunity={data.user.hasCommunity} inviteUrl={data.user.communityInviteUrl} />
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <HabitsPanel habits={data.habits} onHabitsChange={setHabits} />
                </div>
                <CompanionCard companion={data.companion} />
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                  <MoodCurve days={data.moods.days} entries={data.moods.entries} />
                  <InsightsPanel
                    days={data.moods.days}
                    entries={data.moods.entries}
                    hasTherapist={Boolean(data.therapist)}
                    shareCheckins={data.user.shareCheckins}
                    onShareChange={onShareChange}
                  />
                </div>
                <div className="space-y-5">
                  <SessionNotes notes={data.notes} />
                  {data.subscription && <PlanCard subscription={data.subscription} onChanged={load} />}
                </div>
              </div>
            </div>
          )}

          {data?.companion && (
            <CompanionWidget
              firstName={firstName}
              started={data.companion.started}
              defaultOpen={openChat}
              onUsage={onCompanionUsage}
            />
          )}

          <p className="mt-12 text-center text-xs leading-relaxed text-[#5f6f68]/90">
            {config.appName} is not a crisis service. If you&apos;re in danger or thinking about suicide, call your local
            emergency number. In India, call{" "}
            <a href={`tel:${CRISIS_LINE.number}`} className="font-semibold underline">
              {CRISIS_LINE.name} {CRISIS_LINE.number}
            </a>
            ; elsewhere, find a free helpline at{" "}
            <a href={HELPLINE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              findahelpline.com
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#e9eee6]" />}>
      <DashboardContent />
    </Suspense>
  );
}
