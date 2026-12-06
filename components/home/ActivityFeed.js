"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";

// What a member's week looks like between sessions: each item is a real feature.
const EVENTS = [
  { icon: "🙂", title: "Mood check-in saved", detail: "Feeling a bit lighter today" },
  { icon: "📝", title: "Your therapist added session notes", detail: "Summary and one step to try this week" },
  { icon: "🌿", title: "Habit done", detail: "Breathe for 2 minutes" },
  { icon: "🫧", title: "One calm minute finished", detail: "In for 4, hold for 4, out for 6" },
  { icon: "💬", title: "New reply in your community", detail: "Someone replied to your post" },
  { icon: "📅", title: "Next session booked", detail: "Thursday · 7:00 PM · Google Meet" },
];

const VISIBLE = 4;

/** Notifications that slide in one at a time, newest on top. Pauses when off screen. */
export default function ActivityFeed() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const [count, setCount] = useState(VISIBLE);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setCount((c) => c + 1), 2400);
    return () => clearInterval(id);
  }, [inView, reduce]);

  // The newest `VISIBLE` items, cycling through EVENTS forever.
  const items = Array.from({ length: VISIBLE }, (_, k) => {
    const n = count - 1 - k;
    return { key: n, ...EVENTS[((n % EVENTS.length) + EVENTS.length) % EVENTS.length] };
  });

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-md" aria-hidden>
      <div className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {items.map((it, k) => (
            <motion.div
              key={it.key}
              layout
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1 - k * 0.18, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="flex items-center gap-3 rounded-2xl bg-white/[0.08] p-3.5 ring-1 ring-white/10 backdrop-blur-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">{it.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{it.title}</p>
                <p className="truncate text-xs text-white/60">{it.detail}</p>
              </div>
              <span className="text-[10px] text-white/40">{k === 0 ? "now" : `${k * 2}h`}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1d382f] to-transparent" />
    </div>
  );
}
