"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MAX_ACTIVE_HABITS, PACKS, PROGRAMS, PROGRAM_DAYS } from "@/lib/habits";
import { Icon, Panel } from "./ui";
import { ActivitySheet, ProgramPreview } from "./HabitActivity";

const EMOJIS = ["🌱", "📖", "💧", "🧘", "✍️", "🥗", "🎧", "🛏️"];

async function call(url, method, body) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

/** 30 small segments: done days filled, today highlighted. */
function ProgramPath({ habit }) {
  const pct = Math.round((habit.programDone / PROGRAM_DAYS) * 100);
  return (
    <div>
      <div className="flex gap-[3px]" aria-hidden>
        {Array.from({ length: PROGRAM_DAYS }, (_, i) => {
          const filled = i < habit.programDone;
          const today = i === habit.programDone && !habit.doneToday && !habit.finished;
          return (
            <span
              key={i}
              className={`h-2 flex-1 rounded-full ${filled ? "bg-[#6f9a6a]" : today ? "bg-[#ec8a4b] animate-pulse" : "bg-[#24382e]/10"}`}
            />
          );
        })}
      </div>
      <p className="mt-1.5 flex justify-between text-[11px] text-[#5f6f68]">
        <span>
          {habit.programDone} of {PROGRAM_DAYS} days done
        </span>
        <span>{pct}%</span>
      </p>
    </div>
  );
}

function HabitCard({ habit, onOpen, onChange, onError }) {
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);

  const act = async (action) => {
    setBusy(true);
    try {
      const { habit: h } = await call(`/api/me/habits/${habit.id}`, "PATCH", { action });
      onChange(habit.id, h);
      setMenu(false);
    } catch (e) {
      onError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const done = habit.doneToday;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative flex flex-col rounded-3xl p-4 transition-colors ${done ? "bg-[#e9eee6]" : "bg-[#f6f4ee]"}`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm ring-1 ring-black/5" aria-hidden>
          {habit.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-semibold text-[#1f2d27]">{habit.name}</p>
            <span
              className="ml-auto flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#c0611f]"
              title={`${habit.streak}-day streak`}
            >
              {Icon.flame("h-3.5 w-3.5")} {habit.streak}
            </span>
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-expanded={menu}
              aria-label={`More options for ${habit.name}`}
              className="-mr-1 shrink-0 rounded-full px-2 text-lg leading-none text-[#5f6f68] hover:bg-white"
            >
              ⋯
            </button>
          </div>
          <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-[#8a9a92]">
            {habit.program ? (habit.finished ? "Program complete" : `Day ${habit.programDay} of ${PROGRAM_DAYS}`) : "Daily habit"}
            {habit.time && !habit.finished ? ` · ${habit.time}` : ""}
          </p>
        </div>
      </div>

      {habit.program && !habit.finished && (
        <p className="mt-3 text-sm leading-snug text-[#3c4b44]">
          <span className="font-semibold text-[#1f2d27]">Today: </span>
          {habit.todayTask}
        </p>
      )}

      {habit.program && (
        <div className="mt-3">
          <ProgramPath habit={habit} />
        </div>
      )}
      {!habit.program && (
        <div className="mt-3 flex items-center gap-1.5" aria-label="Last 7 days">
          {habit.week.map((d) => (
            <span key={d.day} title={d.day} className={`h-2 flex-1 rounded-full ${d.done ? "bg-[#6f9a6a]" : "bg-[#24382e]/10"}`} />
          ))}
          <span className="ml-1 text-[11px] text-[#5f6f68]">last 7 days</span>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2">
        {done ? (
          <>
            <span className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white py-2.5 text-sm font-semibold text-[#24382e]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#24382e] text-white">{Icon.check("h-3 w-3")}</span>
              Done for today
            </span>
            <button type="button" onClick={() => act("undo")} disabled={busy} className="rounded-full px-3 py-2.5 text-xs font-medium text-[#5f6f68] hover:text-[#1f2d27]">
              Undo
            </button>
          </>
        ) : habit.overdue ? (
          <button type="button" onClick={() => act("restart")} disabled={busy} className="flex-1 rounded-full bg-[#24382e] py-2.5 text-sm font-semibold text-white">
            Restart from day 1
          </button>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={busy}
            onClick={() => (habit.program && !habit.finished ? onOpen(habit.id) : act("done"))}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#24382e] py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_-10px_rgba(36,56,46,0.8)] transition-colors hover:bg-[#1a2a22]"
          >
            {habit.program && !habit.finished ? (
              <>
                Start today&apos;s activity {Icon.arrow("h-4 w-4")}
              </>
            ) : (
              <>
                {Icon.check("h-4 w-4")} Mark today done
              </>
            )}
          </motion.button>
        )}
      </div>

      {habit.finished && !done && (
        <button type="button" onClick={() => act("restart")} disabled={busy} className="mt-2 text-xs font-semibold text-[#24382e] underline">
          Start a fresh 30 days
        </button>
      )}

      <p className="mt-3 text-[11px] text-[#5f6f68]">
        {habit.freezesLeft > 0
          ? `🧊 ${habit.freezesLeft} freeze day${habit.freezesLeft > 1 ? "s" : ""}: miss a day and your streak is safe.`
          : "🧊 No freeze days left. You earn one every 7 days you show up."}
      </p>

      {menu && (
        <div className="absolute right-3 top-14 z-10 w-48 rounded-2xl bg-white p-2 text-sm shadow-xl ring-1 ring-black/5">
          {habit.program && (
            <button type="button" onClick={() => act("restart")} disabled={busy} className="block w-full rounded-xl px-3 py-2 text-left text-[#1f2d27] hover:bg-[#f6f4ee]">
              Restart from day 1
            </button>
          )}
          <button type="button" onClick={() => act("archive")} disabled={busy} className="block w-full rounded-xl px-3 py-2 text-left text-red-700 hover:bg-red-50">
            Stop tracking
          </button>
        </div>
      )}
    </motion.li>
  );
}

function HowItWorks() {
  const steps = [
    ["🧭", "Pick a program", "Small, 30-day plans for calm, sleep or energy."],
    ["▶️", "Do today's activity", "A 2–10 minute guided step, right here."],
    ["🔥", "Mark it done", "Build your streak. Freeze days cover a missed day."],
  ];
  return (
    <ol className="grid gap-2 sm:grid-cols-3">
      {steps.map(([e, t, d], i) => (
        <li key={t} className="flex gap-3 rounded-2xl bg-[#f6f4ee] p-3.5">
          <span className="text-xl" aria-hidden>{e}</span>
          <span>
            <span className="block text-sm font-semibold text-[#1f2d27]">
              {i + 1}. {t}
            </span>
            <span className="block text-xs leading-snug text-[#5f6f68]">{d}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function AddHabit({ habits, onAdded, onError, onClose }) {
  const [tab, setTab] = useState("programs");
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null); // { program } or { pack }
  const active = new Set(habits.map((h) => h.program).filter(Boolean));

  const add = async (body) => {
    setBusy(true);
    try {
      const { habit } = await call("/api/me/habits", "POST", body);
      onAdded(habit);
      return true;
    } catch (e) {
      onError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const start = async () => {
    if (preview?.program) {
      if (await add({ program: preview.program })) {
        setPreview(null);
        onClose();
      }
      return;
    }
    const pack = PACKS.find((p) => p.key === preview?.pack);
    if (!pack) return;
    for (const p of pack.programs) {
      if (active.has(p)) continue;
      if (!(await add({ program: p }))) break;
    }
    setPreview(null);
    onClose();
  };

  return (
    <div className="rounded-3xl bg-[#fbfaf7] p-4 ring-1 ring-[#24382e]/10">
      <div className="flex rounded-full bg-[#f0eee6] p-1 text-sm" role="tablist">
        {[
          ["programs", "30-day programs"],
          ["packs", "Starter packs"],
          ["custom", "My own"],
        ].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`flex-1 rounded-full py-1.5 font-medium transition ${tab === k ? "bg-[#24382e] text-white" : "text-[#5f6f68]"}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === "programs" && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {Object.entries(PROGRAMS).map(([key, p]) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => setPreview({ program: key })}
                className="group flex h-full w-full items-start gap-3 rounded-2xl bg-white p-3.5 text-left ring-1 ring-[#24382e]/10 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[#24382e]/25"
              >
                <span className="text-2xl" aria-hidden>{p.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-semibold text-[#1f2d27]">
                    {p.name}
                    {active.has(key) && <span className="rounded-full bg-[#e9eee6] px-2 py-0.5 text-[10px] font-semibold text-[#24382e]">On</span>}
                  </span>
                  <span className="block text-xs leading-snug text-[#5f6f68]">{p.blurb}</span>
                  <span className="mt-1.5 block text-[11px] font-medium text-[#8a9a92]">{p.time}{/min/.test(p.time) ? " a day" : ""}</span>
                </span>
                <span className="mt-1 text-[#8a9a92] transition group-hover:translate-x-0.5 group-hover:text-[#24382e]">{Icon.arrow("h-4 w-4")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {tab === "packs" && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {PACKS.map((pack) => (
            <li key={pack.key}>
              <button
                type="button"
                onClick={() => setPreview({ pack: pack.key })}
                className="h-full w-full rounded-2xl bg-white p-4 text-left ring-1 ring-[#24382e]/10 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[#24382e]/25"
              >
                <span className="text-2xl" aria-hidden>{pack.emoji}</span>
                <span className="mt-1 block text-sm font-semibold text-[#1f2d27]">{pack.name}</span>
                <span className="mt-1 block text-xs text-[#5f6f68]">{pack.programs.map((p) => PROGRAMS[p].name).join(" · ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {tab === "custom" && (
        <form
          className="mt-3 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await add({ name, emoji })) onClose();
          }}
        >
          <p className="text-xs text-[#5f6f68]">Track anything you want to do daily. You&apos;ll tick it off each day you do it.</p>
          <div className="flex flex-wrap gap-1.5">
            {EMOJIS.map((em) => (
              <button key={em} type="button" onClick={() => setEmoji(em)} aria-pressed={emoji === em} aria-label={`Icon ${em}`} className={`h-9 w-9 rounded-xl text-lg ${emoji === em ? "bg-white ring-2 ring-[#24382e]" : "bg-white/60"}`}>
                {em}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              placeholder="e.g. Read 10 pages, drink 8 glasses of water"
              aria-label="Habit name"
              className="min-w-0 flex-1 rounded-full bg-white px-4 py-2.5 text-sm text-[#1f2d27] outline-none ring-1 ring-[#24382e]/15 focus:ring-[#24382e]/40"
            />
            <button type="submit" disabled={busy || !name.trim()} className="rounded-full bg-[#24382e] px-5 text-sm font-semibold text-white disabled:opacity-50">
              Add
            </button>
          </div>
        </form>
      )}
      {habits.length > 0 && (
        <button type="button" onClick={onClose} className="mt-3 text-xs font-medium text-[#5f6f68] underline">
          Close
        </button>
      )}

      <ProgramPreview
        open={Boolean(preview)}
        programKey={preview?.program}
        packKey={preview?.pack}
        active={active}
        busy={busy}
        onClose={() => setPreview(null)}
        onStart={start}
      />
    </div>
  );
}

export default function HabitsPanel({ habits, onHabitsChange }) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const doneToday = habits.filter((h) => h.doneToday).length;
  const best = habits.reduce((m, h) => Math.max(m, h.streak), 0);
  const current = habits.find((h) => h.id === openId) || null;

  // From the latest list, so two quick taps on different habits don't undo each other.
  const update = (id, h) =>
    onHabitsChange((prev) => (h ? prev.map((x) => (x.id === id ? h : x)) : prev.filter((x) => x.id !== id)));

  const open = (id) => {
    setError("");
    setOpenId(id);
    setSheetOpen(true);
  };

  // Marks today done from the activity sheet and returns the updated habit.
  const markDone = async () => {
    const { habit: h } = await call(`/api/me/habits/${current.id}`, "PATCH", { action: "done" });
    // Keep the sheet's habit stable during the celebration; update the list behind it.
    onHabitsChange((prev) => prev.map((x) => (x.id === h.id ? h : x)));
    return h;
  };

  return (
    <Panel
      id="habits"
      title="Habits & challenges"
      action={
        habits.length > 0 && (
          <span className="rounded-full bg-[#fde7d6] px-3 py-1.5 text-xs font-semibold text-[#8a4517]">
            {doneToday}/{habits.length} done today{best > 1 ? ` · best streak ${best}` : ""}
          </span>
        )
      }
    >
      {habits.length === 0 && (
        <div className="mb-4">
          <p className="mb-3 text-sm text-[#5f6f68]">Small things, done daily, change how you feel. Here&apos;s how it works:</p>
          <HowItWorks />
        </div>
      )}
      {habits.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {habits.map((h) => (
            <HabitCard key={h.id} habit={h} onOpen={open} onChange={update} onError={setError} />
          ))}
        </ul>
      )}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-4">
        {adding || habits.length === 0 ? (
          <AddHabit habits={habits} onAdded={(h) => onHabitsChange((prev) => [...prev, h])} onError={setError} onClose={() => setAdding(false)} />
        ) : (
          habits.length < MAX_ACTIVE_HABITS && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setAdding(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#24382e] ring-1 ring-[#24382e]/15 transition hover:ring-[#24382e]/40"
            >
              {Icon.plus()} Add a habit
            </button>
          )
        )}
      </div>

      <ActivitySheet habit={current} open={sheetOpen} onClose={() => setSheetOpen(false)} onDone={markDone} />
    </Panel>
  );
}
