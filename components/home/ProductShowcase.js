"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { BrowserFrame } from "./Devices";
import { display, Eyebrow } from "./theme";

// An illustration of the member dashboard. Every panel is a real part of the product;
// the values are examples.
function DashboardMock() {
  return (
    <div className="grid gap-4 bg-[#fbf8f2] p-4 text-left sm:p-6 md:grid-cols-[1.25fr_1fr]">
      <div className="space-y-4">
        <div>
          <p className="text-xs text-[#5c6e6a]">Good evening</p>
          <p className={`${display.className} text-xl text-[#1e2d2a] sm:text-2xl`}>Today, one small step.</p>
        </div>

        <div className="rounded-2xl bg-white p-4 ring-1 ring-[#efe7d6]">
          <p className="text-sm font-semibold text-[#1e2d2a]">How are you feeling right now?</p>
          <div className="mt-3 grid grid-cols-5 gap-2 text-xl sm:text-2xl" aria-hidden>
            {["😞", "😔", "😐", "🙂", "😊"].map((e, i) => (
              <span key={e} className={`flex aspect-square items-center justify-center rounded-xl ${i === 3 ? "bg-emerald-100 ring-2 ring-emerald-600/40" : "bg-[#f6f1e7]"}`}>
                {e}
              </span>
            ))}
          </div>
          <div className="mt-4 flex h-14 items-end gap-1.5" aria-hidden>
            {[30, 46, 38, 52, 60, 48, 70, 64, 78, 72, 84, 80].map((h, i) => (
              <span key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-[#9cb88a] to-[#cfe0d3]" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#1d382f] p-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#c9dcc4]">Try this before next time</p>
          <p className="mt-2 text-sm leading-relaxed text-white/90">
            When a worry shows up, write it down, then one thing about it you can control.
          </p>
          <p className="mt-3 text-[11px] text-white/55">From your therapist&apos;s session notes</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl bg-white p-4 ring-1 ring-[#efe7d6]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">Your next session</p>
          <p className="mt-1.5 font-semibold text-[#1e2d2a]">Thursday · 7:00 PM</p>
          <p className="text-xs text-[#5c6e6a]">Google Meet · 40 min</p>
          <span className="mt-3 inline-flex rounded-full bg-[#1d382f] px-3 py-1.5 text-xs font-semibold text-white">Join on Google Meet</span>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-[#efe7d6]">
          <span className="relative flex h-14 w-14 shrink-0 items-center justify-center" aria-hidden>
            <span className="absolute inset-0 rounded-full bg-[#cfe0d3] motion-safe:animate-[float_4s_ease-in-out_infinite]" />
            <span className="relative h-7 w-7 rounded-full bg-[#9cb88a]" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#1e2d2a]">One calm minute</p>
            <p className="text-xs text-[#5c6e6a]">In for 4, hold for 4, out for 6.</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 ring-1 ring-[#efe7d6]">
          <p className="text-sm font-semibold text-[#1e2d2a]">Today&apos;s step</p>
          <div className="mt-2.5 space-y-2 text-sm text-[#46574f]">
            {["Breathe for 2 minutes", "Write 3 lines", "Phone down by 11"].map((t, i) => (
              <div key={t} className="flex items-center gap-2">
                <span className={`flex h-4 w-4 items-center justify-center rounded ${i < 2 ? "bg-[#9cb88a]" : "ring-1 ring-[#1d382f]/25"}`} aria-hidden>
                  {i < 2 && <span className="h-1.5 w-1.5 rounded-sm bg-[#1d382f]" />}
                </span>
                <span className={i < 2 ? "text-[#5c6e6a] line-through decoration-[#9cb88a]" : ""}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The dashboard in a browser window that starts tilted back and settles flat as you
 * scroll to it.
 */
export default function ProductShowcase() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [40, 0]);

  return (
    <section className="relative overflow-hidden bg-[#f4e6d1] pb-20 pt-6 sm:pb-28">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-[#f8f4ec]" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>A peek inside</Eyebrow>
          <h2 className={`${display.className} mt-4 text-3xl font-medium leading-tight tracking-[-0.01em] text-[#1e2d2a] sm:text-[2.8rem]`}>
            A calm space that&apos;s yours, every day.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#46574f]">
            Your sessions, your therapist&apos;s notes and a few gentle tools, all in one place.
          </p>
        </div>

        <div ref={ref} className="mt-12 [perspective:1400px]">
          <motion.div style={reduce ? undefined : { rotateX, scale, y, transformOrigin: "50% 0%" }}>
            <BrowserFrame>
              <DashboardMock />
            </BrowserFrame>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
