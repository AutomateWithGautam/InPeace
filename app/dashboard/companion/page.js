"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon, display } from "@/components/dashboard/ui";
import { CRISIS_LINE, EMERGENCY_NUMBER, MAX_MESSAGE_CHARS } from "@/lib/companion";

const STARTERS = [
  "I can't switch off tonight",
  "Work has been a lot this week",
  "Help me get ready for my next session",
  "I just want to vent for a bit",
];

function Consent({ onAgree, busy }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="mx-auto max-w-xl rounded-[28px] bg-white p-6 shadow-[0_8px_24px_-12px_rgba(31,45,39,0.12)] sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ece9fb] text-[#5b52b5]">{Icon.sparkle("h-6 w-6")}</span>
      <h1 className={`${display.className} mt-4 text-2xl text-[#1f2d27]`}>Before we start</h1>
      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#3c4b44]">
        <li>• This is an <strong>AI wellness companion</strong>, not a therapist or a doctor. It can&apos;t diagnose or advise on medication.</li>
        <li>• To make replies personal, it reads your recent check-ins (mood, sleep, energy, tags) and habits. Your private notes and reflections are not shared.</li>
        <li>• Your messages are stored so it can remember the conversation, and are processed by our AI provider, Anthropic, to write replies. You can delete the conversation at any time.</li>
        <li>• Your therapist doesn&apos;t see these chats.</li>
        <li>
          • <strong>It is not a crisis service.</strong> If you&apos;re in danger or thinking about suicide, call {CRISIS_LINE.name}{" "}
          <a className="font-semibold underline" href={`tel:${CRISIS_LINE.number}`}>{CRISIS_LINE.number}</a> or {EMERGENCY_NUMBER}.
        </li>
      </ul>
      <label className="mt-6 flex items-start gap-3 text-sm text-[#1f2d27]">
        <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#24382e]" />
        I understand and agree to my messages and check-ins being used this way.
      </label>
      <button
        onClick={onAgree}
        disabled={!ok || busy}
        className="mt-5 w-full rounded-full bg-[#24382e] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1a2a22] disabled:opacity-50"
      >
        {busy ? "One moment…" : "Start talking"}
      </button>
    </div>
  );
}

function Bubble({ m }) {
  const mine = m.role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-line rounded-3xl px-4 py-3 text-[15px] leading-relaxed sm:max-w-[75%] ${
          mine
            ? "rounded-br-lg bg-[#24382e] text-white"
            : m.crisis
            ? "rounded-bl-lg bg-[#fde7d6] text-[#1f2d27] ring-1 ring-[#ec8a4b]/40"
            : "rounded-bl-lg bg-white text-[#1f2d27] shadow-[0_1px_2px_rgba(31,45,39,0.06)]"
        }`}
      >
        {m.content}
        {m.crisis && !mine && (
          <a href={`tel:${CRISIS_LINE.number}`} className="mt-3 flex w-fit items-center gap-2 rounded-full bg-[#24382e] px-4 py-2 text-sm font-semibold text-white">
            Call {CRISIS_LINE.name} {CRISIS_LINE.number}
          </a>
        )}
      </div>
    </div>
  );
}

export default function CompanionPage() {
  const [state, setState] = useState(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const endRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/me/companion", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setState(await res.json());
    } catch {
      setError("We couldn't load your companion. Please refresh the page.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [state?.messages?.length, pending]);

  const patch = async (body) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/me/companion", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error();
      setState(await res.json());
    } catch {
      setError("Couldn't save that. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const send = async (msg) => {
    const message = (msg ?? text).trim();
    if (!message || sending) return;
    setSending(true);
    setError("");
    setPending(message);
    setText("");
    try {
      const res = await fetch("/api/me/companion", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      const data = await res.json().catch(() => ({}));
      if (data.messages) setState(data);
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        if (!data.limitReached) setText(message);
      }
    } catch {
      setError("Couldn't send. Check your connection and try again.");
      setText(message);
    } finally {
      setPending(null);
      setSending(false);
    }
  };

  const clearAll = async () => {
    if (!window.confirm("Delete this whole conversation? This can't be undone.")) return;
    setBusy(true);
    try {
      const res = await fetch("/api/me/companion", { method: "DELETE" });
      if (!res.ok) throw new Error();
      setState((s) => ({ ...s, messages: [] }));
      setMenu(false);
    } catch {
      setError("Couldn't delete. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const a = state?.access;
  const out = a && a.remaining <= 0;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f3f1fb]">
      <header className="sticky top-0 z-10 border-b border-[#24382e]/5 bg-[#f3f1fb]/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Link href="/dashboard" className="rounded-full p-2 text-[#24382e] hover:bg-white" aria-label="Back to dashboard">
            <span className="block rotate-180">{Icon.arrow("h-5 w-5")}</span>
          </Link>
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8d82df] to-[#5b52b5] text-white">{Icon.sparkle()}</span>
          <div className="min-w-0 flex-1">
            <p className={`${display.className} text-lg leading-tight text-[#1f2d27]`}>Wellness companion</p>
            {a && (
              <p className="truncate text-xs text-[#5f6f68]">
                {a.label} · {a.period === "total" ? `${a.remaining} free messages left` : `${a.remaining}/${a.limit} left today`}
              </p>
            )}
          </div>
          {state?.consented && (
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Companion settings" className="rounded-full px-3 py-2 text-xl leading-none text-[#5f6f68] hover:bg-white">
                ⋯
              </button>
              {menu && (
                <div className="absolute right-0 top-11 w-72 rounded-2xl bg-white p-4 text-sm shadow-xl ring-1 ring-black/5">
                  {a?.therapistContext && (
                    <label className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 accent-[#24382e]"
                        checked={state.useTherapistNotes}
                        disabled={busy}
                        onChange={(e) => patch({ useTherapistNotes: e.target.checked })}
                      />
                      <span>
                        <span className="font-medium text-[#1f2d27]">Use my therapist&apos;s homework</span>
                        <span className="block text-xs text-[#5f6f68]">Lets the companion help you with the step your therapist suggested.</span>
                      </span>
                    </label>
                  )}
                  <button onClick={clearAll} disabled={busy} className={`${a?.therapistContext ? "mt-4" : ""} w-full rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100`}>
                    Delete conversation
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-4 pt-6">
        {!state && !error && <div className="mx-auto mt-10 h-40 w-full max-w-xl animate-pulse rounded-[28px] bg-white/60" />}

        {state && !state.consented && <Consent busy={busy} onAgree={() => patch({ consent: true })} />}

        {state?.consented && (
          <>
            <div className="flex-1 space-y-3" aria-live="polite">
              {state.messages.length === 0 && !pending && (
                <div className="py-8 text-center">
                  <p className={`${display.className} text-2xl text-[#1f2d27]`}>What&apos;s on your mind?</p>
                  <p className="mt-2 text-sm text-[#5f6f68]">No pressure. Say as much or as little as you like.</p>
                  <div className="mx-auto mt-6 flex max-w-lg flex-wrap justify-center gap-2">
                    {STARTERS.map((s) => (
                      <button key={s} onClick={() => send(s)} disabled={out} className="rounded-full bg-white px-4 py-2 text-sm text-[#24382e] shadow-sm ring-1 ring-[#24382e]/10 hover:ring-[#24382e]/30 disabled:opacity-50">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {state.messages.map((m) => (
                <Bubble key={m.id} m={m} />
              ))}
              {pending && (
                <>
                  <Bubble m={{ role: "user", content: pending }} />
                  <div className="flex justify-start">
                    <div className="flex gap-1 rounded-3xl rounded-bl-lg bg-white px-4 py-4 shadow-sm" aria-label="Companion is typing">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-[#8d82df]" style={{ animationDelay: `${i * 150}ms` }} />
                      ))}
                    </div>
                  </div>
                </>
              )}
              <div ref={endRef} />
            </div>

            {out && (
              <div className="mt-4 rounded-2xl bg-white p-4 text-sm text-[#1f2d27] shadow-sm">
                {a.period === "total" ? (
                  <>
                    You&apos;ve used your free messages. <strong>Community Care</strong> includes the companion every day, plus the community.{" "}
                    <Link href="/#pricing" className="font-semibold text-[#5b52b5] underline">See plans</Link>
                  </>
                ) : (
                  "You've reached today's limit. It resets at midnight. Your check-in and habits are still here for you."
                )}
              </div>
            )}

            {error && <p className="mt-3 rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="sticky bottom-3 mt-4 flex items-end gap-2 rounded-[28px] bg-white p-2 shadow-[0_8px_24px_-12px_rgba(31,45,39,0.2)] ring-1 ring-[#24382e]/5"
            >
              <textarea
                rows={1}
                value={text}
                maxLength={MAX_MESSAGE_CHARS}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                disabled={out}
                placeholder={out ? "Message limit reached" : "Type how you're feeling…"}
                aria-label="Message"
                className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-[#1f2d27] outline-none placeholder:text-[#5f6f68]/70"
              />
              <button
                type="submit"
                disabled={sending || !text.trim() || out}
                aria-label="Send"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#24382e] text-white transition hover:bg-[#1a2a22] disabled:opacity-40"
              >
                {Icon.arrow("h-5 w-5")}
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] text-[#5f6f68]">
              AI companion, not a therapist. In a crisis call {CRISIS_LINE.name}{" "}
              <a href={`tel:${CRISIS_LINE.number}`} className="font-semibold underline">{CRISIS_LINE.number}</a> or {EMERGENCY_NUMBER}.
            </p>
          </>
        )}

        {error && !state && <p className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      </main>
    </div>
  );
}
