"use client";

import { useState } from "react";
import { MAX_ACTIVE_HABITS, PACKS, PROGRAMS, PROGRAM_DAYS } from "@/lib/habits";
import { Icon, Panel } from "./ui";

const EMOJIS = ["🌱", "📖", "💧", "🧘", "✍️", "🥗", "🎧", "🛏️"];

async function call(url, method, body) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

function HabitRow({ habit, onChange, onError }) {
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

  const pct = habit.program ? Math.round((habit.programDone / habit.programTotal) * 100) : null;

  return (
    <li className="rounded-2xl bg-[#f6f4ee] p-4">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => act("toggle")}
          disabled={busy}
          aria-pressed={habit.doneToday}
          aria-label={habit.doneToday ? `Undo ${habit.name} for today` : `Mark ${habit.name} done today`}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl transition ${
            habit.doneToday ? "bg-[#24382e] text-white shadow" : "bg-white ring-1 ring-[#24382e]/15 hover:ring-[#24382e]/40"
          } disabled:opacity-60`}
        >
          {habit.doneToday ? Icon.check("h-5 w-5") : <span aria-hidden>{habit.emoji}</span>}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-semibold text-[#1f2d27]">{habit.name}</p>
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#c0611f]">
              {Icon.flame("h-3.5 w-3.5")} {habit.streak}
            </span>
          </div>
          {habit.program ? (
            <p className="mt-0.5 text-sm leading-snug text-[#5f6f68]">
              <span className="font-medium text-[#24382e]">Day {habit.programDay}:</span> {habit.todayTask}
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-[#5f6f68]">{habit.doneToday ? "Done today. Nice." : "Tap the circle when you've done it."}</p>
          )}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex gap-1" aria-label="Last 7 days">
              {habit.week.map((d) => (
                <span key={d.day} title={d.day} className={`h-2.5 w-2.5 rounded-full ${d.done ? "bg-[#24382e]" : "bg-[#24382e]/[0.12]"}`} />
              ))}
            </div>
            {pct != null && (
              <div className="flex flex-1 items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#24382e]/10">
                  <div className="h-full rounded-full bg-[#9cb88a]" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-[11px] text-[#5f6f68]">
                  {habit.programDone}/{PROGRAM_DAYS}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-expanded={menu}
              aria-label={`More options for ${habit.name}`}
              className="ml-auto rounded-full px-2 text-lg leading-none text-[#5f6f68] hover:bg-white"
            >
              ⋯
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[#5f6f68]">
            {habit.freezesLeft > 0
              ? `🧊 ${habit.freezesLeft} freeze day${habit.freezesLeft > 1 ? "s" : ""} saved. Miss a day and your streak stays.`
              : "🧊 No freeze days left. Earn one every 7 days you show up."}
          </p>
          {(habit.overdue || habit.finished) && !menu && (
            <button type="button" onClick={() => act("restart")} disabled={busy} className="mt-2 text-xs font-semibold text-[#24382e] underline">
              {habit.finished ? "Start a fresh 30 days" : "Restart from day 1"}
            </button>
          )}
          {menu && (
            <div className="mt-3 flex flex-wrap gap-2">
              {habit.program && (
                <button type="button" onClick={() => act("restart")} disabled={busy} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#24382e] ring-1 ring-[#24382e]/15">
                  Restart from day 1
                </button>
              )}
              <button type="button" onClick={() => act("archive")} disabled={busy} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-red-700 ring-1 ring-red-200">
                Stop tracking
              </button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

function AddHabit({ habits, onAdded, onError, onClose }) {
  const [tab, setTab] = useState("programs");
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [busy, setBusy] = useState(false);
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

  const addPack = async (pack) => {
    for (const p of pack.programs) {
      if (active.has(p)) continue;
      if (!(await add({ program: p }))) break;
    }
    onClose();
  };

  return (
    <div className="rounded-3xl border border-dashed border-[#9cb88a] bg-[#fbfaf7] p-4">
      <div className="flex rounded-full bg-[#f6f4ee] p-1 text-sm" role="tablist">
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
                disabled={busy || active.has(key)}
                onClick={async () => (await add({ program: key })) && onClose()}
                className="flex h-full w-full items-start gap-3 rounded-2xl bg-white p-3 text-left ring-1 ring-[#24382e]/10 transition hover:ring-[#24382e]/40 disabled:opacity-50"
              >
                <span className="text-2xl" aria-hidden>{p.emoji}</span>
                <span>
                  <span className="block text-sm font-semibold text-[#1f2d27]">{p.name}{active.has(key) ? " · added" : ""}</span>
                  <span className="block text-xs leading-snug text-[#5f6f68]">{p.blurb}</span>
                </span>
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
                disabled={busy}
                onClick={() => addPack(pack)}
                className="h-full w-full rounded-2xl bg-white p-4 text-left ring-1 ring-[#24382e]/10 transition hover:ring-[#24382e]/40 disabled:opacity-50"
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
      <button type="button" onClick={onClose} className="mt-3 text-xs font-medium text-[#5f6f68] underline">
        Close
      </button>
    </div>
  );
}

export default function HabitsPanel({ habits, onHabitsChange }) {
  const [adding, setAdding] = useState(habits.length === 0);
  const [error, setError] = useState("");
  const doneToday = habits.filter((h) => h.doneToday).length;
  const best = habits.reduce((m, h) => Math.max(m, h.streak), 0);

  const update = (id, h) => onHabitsChange(h ? habits.map((x) => (x.id === id ? h : x)) : habits.filter((x) => x.id !== id));

  return (
    <Panel
      id="habits"
      title="Habits & challenges"
      action={
        habits.length > 0 && (
          <span className="rounded-full bg-[#fde7d6] px-3 py-1.5 text-xs font-semibold text-[#8a4517]">
            {doneToday}/{habits.length} today{best > 1 ? ` · best streak ${best}` : ""}
          </span>
        )
      }
    >
      {habits.length === 0 && !adding && (
        <p className="text-sm text-[#5f6f68]">Small things, done daily, change how you feel. Pick one to start.</p>
      )}
      {habits.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {habits.map((h) => (
            <HabitRow key={h.id} habit={h} onChange={update} onError={setError} />
          ))}
        </ul>
      )}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-4">
        {adding ? (
          <AddHabit habits={habits} onAdded={(h) => onHabitsChange((prev) => [...prev, h])} onError={setError} onClose={() => setAdding(false)} />
        ) : (
          habits.length < MAX_ACTIVE_HABITS && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setAdding(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#24382e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a2a22]"
            >
              {Icon.plus()} {habits.length ? "Add a habit" : "Start a habit"}
            </button>
          )
        )}
      </div>
    </Panel>
  );
}
