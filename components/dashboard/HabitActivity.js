"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { PACKS, PROGRAMS, PROGRAM_DAYS } from "@/lib/habits";
import { Icon, display } from "./ui";

// Guided daily activities for habits, and the preview shown before joining a program.

const spring = { type: "spring", stiffness: 380, damping: 34 };

const fmt = (s) => {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m ? `${m}:${String(r).padStart(2, "0")}` : `${r}s`;
};

function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return phone;
}

/** Bottom sheet on phones, centred card on larger screens. */
export function Sheet({ open, onClose, label, children }) {
  const phone = useIsPhone();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            className="fixed inset-0 z-[80] bg-[#1f2d27]/40 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
        {open && (
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={
              phone
                ? "fixed inset-x-0 bottom-0 z-[81] max-h-[94dvh] overflow-y-auto rounded-t-[28px] bg-[#fbfaf7] pb-[env(safe-area-inset-bottom)]"
                : "fixed left-1/2 top-1/2 z-[81] max-h-[90dvh] w-[min(520px,calc(100vw-2rem))] overflow-y-auto rounded-[32px] bg-[#fbfaf7] shadow-[0_40px_100px_-30px_rgba(31,45,39,0.55)]"
            }
            initial={phone ? { y: "100%", x: 0, scale: 1, opacity: 1 } : { opacity: 0, scale: 0.94, y: "-46%", x: "-50%" }}
            animate={phone ? { y: 0, x: 0, scale: 1, opacity: 1 } : { opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
            exit={phone ? { y: "100%", x: 0 } : { opacity: 0, scale: 0.96, y: "-48%", x: "-50%", transition: { duration: 0.16 } }}
            transition={spring}
          >
            {phone && <span aria-hidden className="mx-auto mt-3 block h-1 w-10 rounded-full bg-[#24382e]/15" />}
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-[#5f6f68] shadow-sm ring-1 ring-black/5 transition hover:text-[#1f2d27]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

const Primary = ({ children, className = "", ...p }) => (
  <motion.button
    whileTap={{ scale: 0.97 }}
    className={`w-full rounded-full bg-[#24382e] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a2a22] disabled:opacity-40 ${className}`}
    {...p}
  >
    {children}
  </motion.button>
);

const Ghost = ({ children, className = "", ...p }) => (
  <button className={`w-full rounded-full px-6 py-3 text-sm font-medium text-[#5f6f68] transition hover:text-[#1f2d27] ${className}`} {...p}>
    {children}
  </button>
);

/* ───────────────────────── Guided activities ───────────────────────── */

function Breath({ seconds, inhale, exhale, onComplete }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState("in");

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => Math.max(l - 1, 0)), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    let alive = true;
    let timer;
    const loop = (p) => {
      if (!alive) return;
      setPhase(p);
      timer = setTimeout(() => loop(p === "in" ? "out" : "in"), (p === "in" ? inhale : exhale) * 1000);
    };
    loop("in");
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [running, inhale, exhale]);

  useEffect(() => {
    if (left === 0 && running) setRunning(false);
  }, [left, running]);

  const finished = left === 0;

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-60 w-60 items-center justify-center">
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full bg-[#9cb88a]/20"
          animate={{ scale: running ? (phase === "in" ? 1 : 0.62) : 0.75 }}
          transition={{ duration: running ? (phase === "in" ? inhale : exhale) : 0.6, ease: "easeInOut" }}
        />
        <motion.span
          aria-hidden
          className="absolute inset-6 rounded-full bg-gradient-to-br from-[#b9d3a6] to-[#6f9a6a] shadow-[0_20px_50px_-20px_rgba(36,56,46,0.6)]"
          animate={{ scale: running ? (phase === "in" ? 1 : 0.55) : 0.7 }}
          transition={{ duration: running ? (phase === "in" ? inhale : exhale) : 0.6, ease: "easeInOut" }}
        />
        <div className="relative text-center text-white">
          <AnimatePresence mode="wait">
            <motion.p
              key={finished ? "done" : running ? phase : "ready"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`${display.className} text-2xl drop-shadow`}
            >
              {finished ? "Well done" : running ? (phase === "in" ? "Breathe in" : "Breathe out") : "Ready"}
            </motion.p>
          </AnimatePresence>
          <p className="mt-1 text-sm text-white/90 drop-shadow">{fmt(left)} left</p>
        </div>
      </div>
      <p className="mt-2 text-center text-sm text-[#5f6f68]">
        In for {inhale}, out for {exhale}. Follow the circle.
      </p>
      <div className="mt-6 w-full space-y-1">
        {finished ? (
          <Primary onClick={onComplete}>Mark today as done</Primary>
        ) : (
          <Primary onClick={() => setRunning((r) => !r)}>{running ? "Pause" : left < seconds ? "Resume" : "Begin breathing"}</Primary>
        )}
        {!finished && left < seconds && <Ghost onClick={onComplete}>I&apos;m done for today</Ghost>}
      </div>
    </div>
  );
}

function Timer({ seconds, steps, cta, flexible, onComplete }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const R = 92;
  const C = 2 * Math.PI * R;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => Math.max(l - 1, 0)), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (left === 0 && running) {
      setRunning(false);
      if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
    }
  }, [left, running]);

  const finished = left === 0;
  const progress = 1 - left / seconds;

  return (
    <div className="flex flex-col items-center">
      <ol className="w-full space-y-2">
        {steps.map((s, i) => (
          <li key={s} className="flex items-start gap-3 rounded-2xl bg-white px-4 py-3 text-sm text-[#1f2d27] ring-1 ring-[#24382e]/5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e9eee6] text-xs font-semibold text-[#24382e]">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <div className="relative mt-6 h-52 w-52">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 208 208" aria-hidden>
          <circle cx="104" cy="104" r={R} fill="none" stroke="#24382e" strokeOpacity="0.08" strokeWidth="10" />
          <motion.circle
            cx="104"
            cy="104"
            r={R}
            fill="none"
            stroke="url(#timerGrad)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={C}
            animate={{ strokeDashoffset: C * (1 - progress) }}
            transition={{ duration: 0.9, ease: "linear" }}
          />
          <defs>
            <linearGradient id="timerGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9cb88a" />
              <stop offset="100%" stopColor="#24382e" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className={`${display.className} text-4xl tabular-nums text-[#1f2d27]`}>{finished ? "🎉" : fmt(left)}</p>
          <p className="mt-1 text-xs text-[#5f6f68]">{finished ? "Time's up" : running ? "Keep going" : "Ready when you are"}</p>
        </div>
      </div>
      <div className="mt-6 w-full space-y-1">
        {finished ? (
          <Primary onClick={onComplete}>Mark today as done</Primary>
        ) : (
          <Primary onClick={() => setRunning((r) => !r)}>{running ? "Pause" : left < seconds ? "Resume" : cta || "Start timer"}</Primary>
        )}
        {!finished && (flexible || left < seconds) && <Ghost onClick={onComplete}>{flexible ? "I did it without the timer" : "I'm done for today"}</Ghost>}
      </div>
    </div>
  );
}

function Reps({ sets, total, unit, onComplete }) {
  const [done, setDone] = useState(() => sets.map(() => false));
  const count = sets.reduce((a, n, i) => a + (done[i] ? n : 0), 0);
  const all = done.every(Boolean);

  return (
    <div>
      <div className="text-center">
        <p className={`${display.className} text-5xl tabular-nums text-[#1f2d27]`}>
          {count}
          <span className="text-2xl text-[#5f6f68]">/{total}</span>
        </p>
        <p className="mt-1 text-sm text-[#5f6f68]">{unit} today. Tap each set when it&apos;s done.</p>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        {sets.map((n, i) => (
          <motion.button
            key={i}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
            aria-pressed={done[i]}
            className={`relative flex h-24 flex-col items-center justify-center rounded-3xl text-center transition-colors ${
              done[i] ? "bg-[#24382e] text-white" : "bg-white text-[#1f2d27] ring-1 ring-[#24382e]/10 hover:ring-[#24382e]/30"
            }`}
          >
            <span className="text-xs opacity-70">Set {i + 1}</span>
            <span className={`${display.className} text-3xl`}>{n}</span>
            <AnimatePresence>
              {done[i] && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#9cb88a]">
                  {Icon.check("h-3.5 w-3.5")}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-[#5f6f68]">Rest 30–60 seconds between sets.</p>
      <div className="mt-5 space-y-1">
        <Primary onClick={onComplete} disabled={!all}>
          {all ? "Mark today as done" : `${done.filter(Boolean).length} of ${sets.length} sets done`}
        </Primary>
        {!all && done.some(Boolean) && <Ghost onClick={onComplete}>That&apos;s all I can do today</Ghost>}
      </div>
    </div>
  );
}

function Journal({ prompts, extra, onComplete }) {
  const [answers, setAnswers] = useState(() => prompts.map(() => ""));
  const [ticked, setTicked] = useState(false);
  const ready = answers.every((a) => a.trim()) && (!extra || ticked);

  return (
    <div>
      <div className="space-y-3">
        {prompts.map((p, i) => (
          <label key={p} className="block rounded-2xl bg-white p-4 ring-1 ring-[#24382e]/5 focus-within:ring-[#9cb88a]">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#5f6f68]">
              <span className="text-base">{["🌤️", "🤝", "🌱"][i] || "✨"}</span> {p}
            </span>
            <textarea
              rows={2}
              value={answers[i]}
              onChange={(e) => setAnswers((a) => a.map((v, j) => (j === i ? e.target.value : v)))}
              placeholder="Write a few words…"
              maxLength={300}
              className="mt-2 w-full resize-none bg-transparent text-[15px] text-[#1f2d27] outline-none placeholder:text-[#5f6f68]/50"
            />
          </label>
        ))}
        {extra && (
          <label className="flex items-center gap-3 rounded-2xl bg-white p-4 text-sm text-[#1f2d27] ring-1 ring-[#24382e]/5">
            <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} className="h-4 w-4 accent-[#24382e]" />
            {extra}
          </label>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-[#5f6f68]">Just for you. What you write here isn&apos;t saved.</p>
      <div className="mt-5">
        <Primary onClick={onComplete} disabled={!ready}>
          {ready ? "Mark today as done" : "Fill in all three to finish"}
        </Primary>
      </div>
    </div>
  );
}

function Checklist({ items, onComplete }) {
  const [done, setDone] = useState(() => items.map(() => false));
  const all = done.every(Boolean);
  return (
    <div>
      <ul className="space-y-2.5">
        {items.map((it, i) => (
          <li key={it}>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
              aria-pressed={done[i]}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm transition-colors ${
                done[i] ? "bg-[#e9eee6] text-[#24382e]" : "bg-white text-[#1f2d27] ring-1 ring-[#24382e]/10"
              }`}
            >
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${done[i] ? "bg-[#24382e] text-white" : "ring-2 ring-[#24382e]/20"}`}>
                {done[i] && Icon.check("h-3.5 w-3.5")}
              </span>
              <span className={done[i] ? "line-through decoration-[#24382e]/30" : ""}>{it}</span>
            </motion.button>
          </li>
        ))}
      </ul>
      <div className="mt-5">
        <Primary onClick={onComplete} disabled={!all}>
          {all ? "Mark tonight as done" : "Tick each one to finish"}
        </Primary>
      </div>
    </div>
  );
}

function Guide({ activity, onComplete }) {
  switch (activity.type) {
    case "breath":
      return <Breath {...activity} onComplete={onComplete} />;
    case "timer":
      return <Timer {...activity} onComplete={onComplete} />;
    case "reps":
      return <Reps {...activity} onComplete={onComplete} />;
    case "journal":
      return <Journal {...activity} onComplete={onComplete} />;
    case "checklist":
      return <Checklist {...activity} onComplete={onComplete} />;
    default:
      return <Primary onClick={onComplete}>Mark today as done</Primary>;
  }
}

/* ───────────────────────── Activity flow ───────────────────────── */

async function burst() {
  try {
    const confetti = (await import("canvas-confetti")).default;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    confetti({ particleCount: 90, spread: 75, startVelocity: 38, origin: { y: 0.6 }, zIndex: 9999, colors: ["#9cb88a", "#24382e", "#ec8a4b", "#f7d9a8", "#8d82df"] });
  } catch {
    /* no confetti, no problem */
  }
}

/**
 * Today's activity for one habit: intro, the guided activity, then a celebration.
 * onDone() marks the day complete and resolves to the updated habit (or throws).
 */
export function ActivitySheet({ habit, open, onClose, onDone }) {
  const [step, setStep] = useState("intro");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const scrollRef = useRef(null);

  // Reset only when the sheet opens for a habit, not when the habit updates mid-flow.
  const habitId = habit?.id;
  const startOnCheck = habit?.activity?.type === "check";
  useEffect(() => {
    if (open) {
      setStep(startOnCheck ? "do" : "intro");
      setError("");
      setResult(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, habitId]);

  if (!habit) return null;
  const program = habit.program ? PROGRAMS[habit.program] : null;

  const complete = async () => {
    setSaving(true);
    setError("");
    try {
      const h = await onDone();
      setResult(h);
      setStep("done");
      burst();
    } catch (e) {
      setError(e.message || "Couldn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const streak = result?.streak ?? habit.streak;

  return (
    <Sheet open={open} onClose={onClose} label={`${habit.name}: today's activity`}>
      <div ref={scrollRef} className="px-6 pb-7 pt-6 sm:px-8 sm:pt-8">
        <AnimatePresence mode="wait" initial={false}>
          {step === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
              <div className="flex items-center gap-3 pr-10">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm ring-1 ring-black/5">{habit.emoji}</span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8a9a92]">
                    {habit.program ? `Day ${habit.programDay} of ${PROGRAM_DAYS}` : "Today"}
                    {habit.time ? ` · ${habit.time}` : ""}
                  </p>
                  <h2 className={`${display.className} text-2xl leading-tight text-[#1f2d27]`}>{habit.name}</h2>
                </div>
              </div>
              <div className="mt-5 rounded-3xl bg-[#24382e] p-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/60">Today&apos;s step</p>
                <p className={`${display.className} mt-1.5 text-xl leading-snug`}>{habit.todayTask}</p>
              </div>
              {habit.tip && (
                <div className="mt-3 flex gap-3 rounded-3xl bg-[#fde7d6]/70 p-4 text-sm leading-relaxed text-[#5a3415]">
                  <span aria-hidden>💡</span>
                  <p>
                    <span className="font-semibold">Tip for today: </span>
                    {habit.tip}
                  </p>
                </div>
              )}
              {habit.why && (
                <p className="mt-4 text-sm leading-relaxed text-[#5f6f68]">
                  <span className="font-semibold text-[#1f2d27]">Why it helps: </span>
                  {habit.why}
                </p>
              )}
              {program?.caution && <p className="mt-3 text-xs leading-relaxed text-[#8a4517]">⚠️ {program.caution}</p>}
              <div className="mt-6 space-y-1">
                <Primary onClick={() => setStep("do")}>Let&apos;s begin</Primary>
                <Ghost onClick={complete} disabled={saving}>Already did it today? Mark it done</Ghost>
              </div>
            </motion.div>
          )}

          {step === "do" && (
            <motion.div key="do" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
              <div className="mb-5 flex items-center gap-3 pr-10">
                {habit.activity?.type !== "check" && (
                  <button onClick={() => setStep("intro")} aria-label="Back" className="flex h-9 w-9 items-center justify-center rounded-full text-[#5f6f68] hover:bg-white">
                    <span className="rotate-180">{Icon.arrow("h-4 w-4")}</span>
                  </button>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8a9a92]">
                    {habit.emoji} {habit.name}
                  </p>
                  <p className={`${display.className} text-lg leading-snug text-[#1f2d27]`}>{habit.program ? habit.todayTask : "Did you do it today?"}</p>
                </div>
              </div>
              <Guide activity={habit.activity || { type: "check" }} onComplete={complete} />
            </motion.div>
          )}

          {step === "done" && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="py-4 text-center">
              <motion.div
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.05 }}
                className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#b9d3a6] to-[#24382e] text-white shadow-[0_20px_40px_-18px_rgba(36,56,46,0.8)]"
              >
                {Icon.check("h-11 w-11")}
              </motion.div>
              <h2 className={`${display.className} mt-5 text-3xl text-[#1f2d27]`}>
                {habit.program ? `Day ${habit.programDay} done` : "Done for today"}
              </h2>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[#5f6f68]">
                {result?.finished ? "You finished all 30 days. That's a real change you made." : "You kept a promise to yourself today. That's how change happens."}
              </p>
              <div className="mx-auto mt-6 grid max-w-xs grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white p-3 ring-1 ring-black/5">
                  <p className="flex items-center justify-center gap-1 text-2xl font-semibold text-[#c0611f]">
                    {Icon.flame("h-5 w-5")} {streak}
                  </p>
                  <p className="text-xs text-[#5f6f68]">day streak</p>
                </div>
                <div className="rounded-2xl bg-white p-3 ring-1 ring-black/5">
                  <p className="text-2xl font-semibold text-[#24382e]">
                    {habit.program ? `${result?.programDone ?? habit.programDone}/${PROGRAM_DAYS}` : result?.week?.filter((d) => d.done).length ?? "✓"}
                  </p>
                  <p className="text-xs text-[#5f6f68]">{habit.program ? "days done" : "this week"}</p>
                </div>
              </div>
              {habit.program && !result?.finished && (
                <p className="mt-5 text-xs text-[#5f6f68]">Come back tomorrow for day {Math.min(habit.programDay + 1, PROGRAM_DAYS)}.</p>
              )}
              <div className="mx-auto mt-6 max-w-xs">
                <Primary onClick={onClose}>Back to my day</Primary>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {error && <p className="mt-4 rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}
        {saving && <p className="mt-3 text-center text-xs text-[#5f6f68]">Saving…</p>}
      </div>
    </Sheet>
  );
}

/* ───────────────────────── Program preview ───────────────────────── */

/** What a program involves, shown before someone starts it. */
export function ProgramPreview({ programKey, packKey, open, onClose, onStart, busy, active }) {
  const pack = packKey ? PACKS.find((p) => p.key === packKey) : null;
  const program = programKey ? PROGRAMS[programKey] : null;

  return (
    <Sheet open={open} onClose={onClose} label={pack ? pack.name : program?.name || "Program"}>
      <div className="px-6 pb-7 pt-6 sm:px-8 sm:pt-8">
        {program && (
          <>
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-4xl shadow-sm ring-1 ring-black/5">{program.emoji}</span>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#8a9a92]">30-day program · {program.time}{/min/.test(program.time) ? " a day" : ""}</p>
            <h2 className={`${display.className} mt-1 text-3xl text-[#1f2d27]`}>{program.name}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#3c4b44]">{program.why}</p>

            <div className="mt-5 rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <p className="text-sm font-semibold text-[#1f2d27]">How it works</p>
              <p className="mt-1 text-sm leading-relaxed text-[#5f6f68]">{program.how}</p>
              <ol className="mt-4 space-y-3">
                {[1, 15, 30].map((d) => (
                  <li key={d} className="flex gap-3">
                    <span className="flex h-9 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[#e9eee6] text-[10px] font-semibold uppercase leading-none text-[#24382e]">
                      Day<span className="text-sm">{d}</span>
                    </span>
                    <p className="text-sm leading-snug text-[#1f2d27]">{program.task(d)}</p>
                  </li>
                ))}
              </ol>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm text-[#3c4b44]">
              {[
                ["🧭", "Each day you get one small step, with a short guided activity right here."],
                ["✅", "Finish it and mark the day done. Your streak and progress grow."],
                ["🧊", "Life happens. Freeze days keep your streak if you miss one."],
              ].map(([e, t]) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden>{e}</span>
                  {t}
                </li>
              ))}
            </ul>
            {program.caution && <p className="mt-4 text-xs leading-relaxed text-[#8a4517]">⚠️ {program.caution}</p>}
          </>
        )}

        {pack && (
          <>
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-4xl shadow-sm ring-1 ring-black/5">{pack.emoji}</span>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#8a9a92]">Starter pack · {pack.programs.length} programs</p>
            <h2 className={`${display.className} mt-1 text-3xl text-[#1f2d27]`}>{pack.name}</h2>
            <p className="mt-2 text-sm text-[#5f6f68]">Three small daily steps that work well together. You can stop any of them later.</p>
            <ul className="mt-5 space-y-2.5">
              {pack.programs.map((k) => (
                <li key={k} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5">
                  <span className="text-2xl" aria-hidden>{PROGRAMS[k].emoji}</span>
                  <span>
                    <span className="block text-sm font-semibold text-[#1f2d27]">
                      {PROGRAMS[k].name} <span className="font-normal text-[#8a9a92]">· {PROGRAMS[k].time}</span>
                      {active?.has(k) && <span className="ml-1 text-xs font-medium text-[#24382e]">· already on</span>}
                    </span>
                    <span className="block text-xs leading-snug text-[#5f6f68]">Day 1: {PROGRAMS[k].task(1)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-7 space-y-1">
          <Primary onClick={onStart} disabled={busy || (program && active?.has(programKey))}>
            {program && active?.has(programKey) ? "You're already doing this" : busy ? "Starting…" : pack ? "Start this pack today" : "Start day 1 today"}
          </Primary>
          <Ghost onClick={onClose}>Not now</Ghost>
        </div>
      </div>
    </Sheet>
  );
}
