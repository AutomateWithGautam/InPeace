"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Icon, display } from "./ui";
import { CRISIS_LINE, EMERGENCY_NUMBER, HELPLINE_DIRECTORY, MAX_MESSAGE_CHARS } from "@/lib/companion";

// Floating AI companion: a launcher in the bottom-right corner that opens a chat
// panel in place (a bottom sheet on phones). Anything on the page can open it
// with openCompanion().

const OPEN_EVENT = "reliefy:companion-open";
const HINT_KEY = "reliefy.companionHintSeen";

export function openCompanion() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_EVENT));
}

const STARTERS = [
  "I can't switch off tonight",
  "Work has been a lot this week",
  "Help me get ready for my next session",
  "I just want to vent for a bit",
];

const spring = { type: "spring", stiffness: 420, damping: 34, mass: 0.9 };

function useIsPhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return phone;
}

const storage = {
  get(k) {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      /* private mode: fine */
    }
  },
};

/* ───────────────────────── Pieces ───────────────────────── */

function Orb({ size = "h-9 w-9", icon = "h-[18px] w-[18px]" }) {
  return (
    <span className={`relative flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full text-white`}>
      <motion.span
        aria-hidden
        className="absolute inset-[-40%] bg-[conic-gradient(from_0deg,#b7aef5,#8d82df,#5b52b5,#7fb8a4,#b7aef5)]"
        animate={{ rotate: 360 }}
        transition={{ duration: 14, ease: "linear", repeat: Infinity }}
      />
      <span aria-hidden className="absolute inset-[2px] rounded-full bg-gradient-to-br from-[#8d82df] to-[#5b52b5] opacity-80" />
      <span className="relative">{Icon.sparkle(icon)}</span>
    </span>
  );
}

function Typing() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      className="flex items-end gap-2"
    >
      <Orb size="h-7 w-7" icon="h-3.5 w-3.5" />
      <div className="flex gap-1.5 rounded-[20px] rounded-bl-md bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(31,45,39,0.06)]" aria-label="Companion is typing">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-[#8d82df]"
            animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }}
          />
        ))}
      </div>
    </motion.div>
  );
}

function Bubble({ m, showAvatar }) {
  const mine = m.role === "user";
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 38 }}
      className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}
    >
      {!mine && (showAvatar ? <Orb size="h-7 w-7" icon="h-3.5 w-3.5" /> : <span className="w-7 shrink-0" />)}
      <div
        className={`max-w-[80%] whitespace-pre-line px-4 py-2.5 text-[14.5px] leading-relaxed ${
          mine
            ? "rounded-[20px] rounded-br-md bg-gradient-to-br from-[#2c4637] to-[#1f3128] text-white shadow-[0_6px_16px_-10px_rgba(31,49,40,0.7)]"
            : m.crisis
            ? "rounded-[20px] rounded-bl-md bg-[#fde7d6] text-[#1f2d27] ring-1 ring-[#ec8a4b]/40"
            : "rounded-[20px] rounded-bl-md bg-white text-[#1f2d27] shadow-[0_1px_2px_rgba(31,45,39,0.06)]"
        }`}
      >
        {m.content}
        {m.crisis && !mine && (
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={`tel:${CRISIS_LINE.number}`} className="flex w-fit items-center gap-2 rounded-full bg-[#24382e] px-4 py-2 text-sm font-semibold text-white">
              In India: call {CRISIS_LINE.name} {CRISIS_LINE.number}
            </a>
            <a
              href={HELPLINE_DIRECTORY.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#24382e] ring-1 ring-[#24382e]/20"
            >
              Elsewhere: find a helpline
            </a>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Consent({ onAgree, busy }) {
  const [ok, setOk] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="px-5 py-6">
      <Orb size="h-12 w-12" icon="h-6 w-6" />
      <h2 className={`${display.className} mt-4 text-2xl text-[#1f2d27]`}>Before we start</h2>
      <ul className="mt-3 space-y-2.5 text-[13.5px] leading-relaxed text-[#3c4b44]">
        <li>• This is an <strong>AI wellness companion</strong>, not a therapist or a doctor. It can&apos;t diagnose or advise on medication.</li>
        <li>• To make replies personal, it reads your recent check-ins (mood, sleep, energy, tags) and habits. Your private notes and reflections are not shared.</li>
        <li>• Your messages are stored so it can remember the conversation, and are processed by our AI provider, Anthropic, to write replies. You can delete the conversation at any time.</li>
        <li>• Your therapist doesn&apos;t see these chats.</li>
        <li>
          • <strong>It is not a crisis service.</strong> If you&apos;re in danger or thinking about suicide, call your local emergency number. In India, call{" "}
          {CRISIS_LINE.name} <a className="font-semibold underline" href={`tel:${CRISIS_LINE.number}`}>{CRISIS_LINE.number}</a> or{" "}
          {EMERGENCY_NUMBER}; elsewhere, find a free helpline at{" "}
          <a className="font-semibold underline" href={HELPLINE_DIRECTORY.url} target="_blank" rel="noopener noreferrer">{HELPLINE_DIRECTORY.name}</a>.
        </li>
      </ul>
      <label className="mt-5 flex items-start gap-3 text-sm text-[#1f2d27]">
        <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#24382e]" />
        I understand and agree to my messages and check-ins being used this way.
      </label>
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onAgree}
        disabled={!ok || busy}
        className="mt-5 w-full rounded-full bg-[#24382e] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1a2a22] disabled:opacity-50"
      >
        {busy ? "One moment…" : "Start talking"}
      </motion.button>
    </motion.div>
  );
}

/* ───────────────────────── Chat panel ───────────────────────── */

function ChatPanel({ firstName, onClose, onUsage, phone }) {
  const [state, setState] = useState(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const apply = useCallback(
    (next) => {
      setState(next);
      if (next?.access) onUsage?.(next.access);
    },
    [onUsage]
  );

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/me/companion", { cache: "no-store" });
        if (!res.ok) throw new Error();
        apply(await res.json());
      } catch {
        setError("We couldn't load your companion. Please try again.");
      }
    })();
  }, [apply]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [state?.messages?.length, pending]);

  useEffect(() => {
    if (state?.consented && !phone) inputRef.current?.focus();
  }, [state?.consented, phone]);

  // Grow the textarea with its content, up to a few lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [text]);

  const patch = async (body) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/me/companion", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error();
      apply(await res.json());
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
      if (data.messages) apply(data);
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
  // No AI key configured yet: say so up front instead of failing on every message.
  const offline = state && state.available === false;
  const messages = state?.messages || [];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#8d82df] via-[#7468cf] to-[#5b52b5] px-4 pb-4 pt-4 text-white">
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-white/10 blur-[1px]"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <span aria-hidden className="pointer-events-none absolute -bottom-14 left-10 h-28 w-28 rounded-full bg-white/5" />
        {phone && <span aria-hidden className="mx-auto mb-3 block h-1 w-10 rounded-full bg-white/40" />}
        <div className="relative flex items-center gap-3">
          <span className="relative">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur">{Icon.sparkle("h-5 w-5")}</span>
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#7fe0b0] ring-2 ring-[#6d62cb]" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className={`${display.className} text-[19px] leading-tight`}>Wellness companion</p>
            <p className="truncate text-xs text-white/80">
              {a ? (a.period === "total" ? `Here for you · ${a.remaining} free messages left` : `Here for you · ${a.remaining}/${a.limit} left today`) : "Here for you"}
            </p>
          </div>
          {state?.consented && (
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Companion settings" className="flex h-9 w-9 items-center justify-center rounded-full text-lg leading-none text-white/90 transition hover:bg-white/15">
                ⋯
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.16 }}
                    style={{ transformOrigin: "top right" }}
                    className="absolute right-0 top-11 z-20 w-64 rounded-2xl bg-white p-3 text-sm text-[#1f2d27] shadow-xl ring-1 ring-black/5"
                  >
                    {a?.therapistContext && (
                      <label className="mb-3 flex items-start gap-3 rounded-xl p-1">
                        <input
                          type="checkbox"
                          className="mt-0.5 h-4 w-4 accent-[#24382e]"
                          checked={state.useTherapistNotes}
                          disabled={busy}
                          onChange={(e) => patch({ useTherapistNotes: e.target.checked })}
                        />
                        <span>
                          <span className="font-medium">Use my therapist&apos;s homework</span>
                          <span className="block text-xs text-[#5f6f68]">Lets the companion help with the step your therapist suggested.</span>
                        </span>
                      </label>
                    )}
                    <button onClick={clearAll} disabled={busy} className="w-full rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100">
                      Delete conversation
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          <button onClick={onClose} aria-label="Close companion" className="flex h-9 w-9 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              {phone ? <path d="m6 9 6 6 6-6" /> : <path d="M18 6 6 18M6 6l12 12" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Body */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f6f4fc]" onClick={() => menu && setMenu(false)}>
        {!state && !error && (
          <div className="space-y-3 p-5">
            {[60, 80, 45].map((w, i) => (
              <div key={i} className="h-10 animate-pulse rounded-2xl bg-white/80" style={{ width: `${w}%`, marginLeft: i === 1 ? "auto" : 0 }} />
            ))}
          </div>
        )}

        {state && !state.consented && <Consent busy={busy} onAgree={() => patch({ consent: true })} />}

        {state?.consented && (
          <div className="space-y-2.5 px-4 py-5" aria-live="polite">
            {messages.length === 0 && !pending && (
              <div className="pb-2 pt-6 text-center">
                <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring} className="mx-auto w-fit">
                  <Orb size="h-14 w-14" icon="h-7 w-7" />
                </motion.div>
                <p className={`${display.className} mt-4 text-[22px] text-[#1f2d27]`}>
                  Hi{firstName ? ` ${firstName}` : ""}, what&apos;s on your mind?
                </p>
                <p className="mt-1.5 text-sm text-[#5f6f68]">No pressure. Say as much or as little as you like.</p>
                <motion.div
                  className="mt-5 flex flex-col items-stretch gap-2"
                  initial="hidden"
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}
                >
                  {STARTERS.map((s) => (
                    <motion.button
                      key={s}
                      variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => send(s)}
                      disabled={out}
                      className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-left text-sm text-[#24382e] shadow-[0_1px_2px_rgba(31,45,39,0.05)] ring-1 ring-[#5b52b5]/10 transition-colors hover:ring-[#5b52b5]/30 disabled:opacity-50"
                    >
                      {s}
                      <span className="text-[#8d82df]">{Icon.arrow()}</span>
                    </motion.button>
                  ))}
                </motion.div>
              </div>
            )}

            {messages.map((m, i) => (
              <Bubble key={m.id || i} m={m} showAvatar={m.role !== "user" && messages[i + 1]?.role !== "assistant"} />
            ))}
            {pending && <Bubble m={{ role: "user", content: pending }} />}
            <AnimatePresence>{pending && <Typing key="typing" />}</AnimatePresence>

            {out && (
              <div className="rounded-2xl bg-white p-4 text-sm text-[#1f2d27] shadow-sm">
                {a.period === "total" ? (
                  <>
                    You&apos;ve used your free messages. <strong>Advanced Care</strong> includes the companion every day, and Starter Care for a week after each session.{" "}
                    <Link href="/#pricing" className="font-semibold text-[#5b52b5] underline">See plans</Link>
                  </>
                ) : (
                  "You've reached today's limit. It resets at midnight (India time). Your check-in and habits are still here for you."
                )}
              </div>
            )}
          </div>
        )}

        {offline && (
          <p className="mx-4 mb-3 rounded-2xl bg-[#f6f4fc] px-4 py-2 text-sm text-[#3d3a5c]">
            The companion is switched off for now. Your check-ins and habits still work as usual. If you&apos;re
            struggling, call {CRISIS_LINE.name} on{" "}
            <a href={`tel:${CRISIS_LINE.number}`} className="font-semibold underline">{CRISIS_LINE.number}</a> (India, free,
            24×7) or find a free helpline at{" "}
            <a href={HELPLINE_DIRECTORY.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{HELPLINE_DIRECTORY.name}</a>.
          </p>
        )}
        {error && <p className="mx-4 mb-3 rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}
      </div>

      {/* Composer */}
      {state?.consented && (
        <div className="shrink-0 border-t border-[#5b52b5]/10 bg-white px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-end gap-2 rounded-[22px] bg-[#f6f4fc] p-1.5 ring-1 ring-transparent transition focus-within:bg-white focus-within:ring-[#8d82df]/50"
          >
            <textarea
              ref={inputRef}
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
              // Stays usable at the limit: messages about being unsafe always get crisis support.
              placeholder={offline ? "If you're struggling, you can still write here" : out ? "Limit reached. If you're struggling, write here." : "Type how you're feeling…"}
              aria-label="Message"
              className="min-h-[40px] flex-1 resize-none bg-transparent px-3 py-2 text-[15px] text-[#1f2d27] outline-none placeholder:text-[#5f6f68]/70"
            />
            <motion.button
              type="submit"
              disabled={sending || !text.trim()}
              aria-label="Send"
              animate={{ scale: text.trim() ? 1 : 0.88, opacity: text.trim() ? 1 : 0.45 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8d82df] to-[#5b52b5] text-white shadow-[0_6px_14px_-6px_rgba(91,82,181,0.8)]"
            >
              <svg className="h-[18px] w-[18px] -rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </motion.button>
          </form>
          <p className="mt-1.5 text-center text-[10.5px] text-[#5f6f68]">
            AI companion, not a therapist. In a crisis call your local emergency number (India:{" "}
            <a href={`tel:${CRISIS_LINE.number}`} className="font-semibold underline">{CRISIS_LINE.number}</a>) or visit{" "}
            <a href={HELPLINE_DIRECTORY.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{HELPLINE_DIRECTORY.name}</a>.
          </p>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Widget ───────────────────────── */

export default function CompanionWidget({ firstName, started, defaultOpen = false, onUsage }) {
  const [open, setOpen] = useState(defaultOpen);
  const [hint, setHint] = useState(false);
  const phone = useIsPhone();
  const launcherRef = useRef(null);

  // Open from anywhere on the page (dashboard card, side nav).
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);

  // A one-time gentle hello for people who haven't tried it yet.
  useEffect(() => {
    if (started || storage.get(HINT_KEY)) return;
    const t = setTimeout(() => setHint(true), 2500);
    return () => clearTimeout(t);
  }, [started]);

  useEffect(() => {
    if (open && hint) {
      setHint(false);
      storage.set(HINT_KEY, "1");
    }
  }, [open, hint]);

  // Esc closes; on phones the sheet locks the page behind it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    if (phone) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, phone]);

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  const dismissHint = () => {
    setHint(false);
    storage.set(HINT_KEY, "1");
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && phone && (
          <motion.div
            key="scrim"
            className="fixed inset-0 z-[70] bg-[#1f2d27]/35 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
        )}
        {open && (
          <motion.section
            key="panel"
            role="dialog"
            aria-label="Wellness companion"
            className={
              phone
                ? "fixed inset-x-0 bottom-0 z-[71] h-[92dvh] overflow-hidden rounded-t-[28px] bg-white shadow-[0_-20px_60px_-20px_rgba(31,45,39,0.45)]"
                : "fixed bottom-24 right-5 z-[71] h-[min(640px,calc(100dvh-8rem))] w-[400px] overflow-hidden rounded-[28px] bg-white shadow-[0_30px_80px_-24px_rgba(52,44,120,0.45),0_8px_24px_-12px_rgba(31,45,39,0.2)] ring-1 ring-black/5"
            }
            style={{ transformOrigin: "bottom right" }}
            initial={phone ? { y: "100%" } : { opacity: 0, scale: 0.6, y: 24, x: 12 }}
            animate={phone ? { y: 0 } : { opacity: 1, scale: 1, y: 0, x: 0 }}
            exit={phone ? { y: "100%" } : { opacity: 0, scale: 0.7, y: 20, x: 10, transition: { duration: 0.18 } }}
            transition={phone ? { type: "spring", stiffness: 340, damping: 36 } : spring}
          >
            <ChatPanel firstName={firstName} onClose={close} onUsage={onUsage} phone={phone} />
          </motion.section>
        )}
      </AnimatePresence>

      {/* Launcher (hidden on phones while the sheet is open) */}
      <AnimatePresence>
        {!(open && phone) && (
          <motion.div
            key="launcher"
            className="fixed bottom-5 right-5 z-[72] flex items-center gap-3"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={spring}
          >
            <AnimatePresence>
              {hint && !open && (
                <motion.div
                  initial={{ opacity: 0, x: 12, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 8, scale: 0.95 }}
                  transition={spring}
                  className="flex items-center gap-2 rounded-2xl rounded-br-md bg-white py-2.5 pl-4 pr-2 text-sm text-[#1f2d27] shadow-[0_12px_30px_-12px_rgba(52,44,120,0.45)] ring-1 ring-black/5"
                >
                  <button onClick={() => setOpen(true)} className="text-left">
                    Need to talk? <span className="font-semibold text-[#5b52b5]">I&apos;m here.</span>
                  </button>
                  <button onClick={dismissHint} aria-label="Dismiss" className="flex h-6 w-6 items-center justify-center rounded-full text-[#5f6f68] hover:bg-[#f3f1fb]">
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              ref={launcherRef}
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close wellness companion" : "Open wellness companion"}
              aria-expanded={open}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-br from-[#8d82df] to-[#5b52b5] text-white shadow-[0_14px_30px_-10px_rgba(91,82,181,0.85)] outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-[#5b52b5]"
            >
              {/* Slow "breathing" halo: calm, not attention-grabbing. */}
              {!open && (
                <>
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-[#8d82df]"
                    animate={{ scale: [1, 1.45], opacity: [0.35, 0] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: "easeOut" }}
                  />
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-[#8d82df]"
                    animate={{ scale: [1, 1.45], opacity: [0.25, 0] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: "easeOut", delay: 1.6 }}
                  />
                </>
              )}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={open ? "close" : "open"}
                  className="relative"
                  initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {open ? (
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
                  ) : (
                    Icon.sparkle("h-7 w-7")
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
