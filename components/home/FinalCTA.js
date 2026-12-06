import Link from "next/link";
import { display, sessionFrom } from "./theme";
import Reveal from "@/components/motion/Reveal";
import Grain from "@/components/motion/Grain";
import Magnetic from "@/components/motion/Magnetic";

// Soft light falling from above onto the last call to action, like a lamp in a dark room.
function Lamp() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] overflow-hidden" aria-hidden>
      {/* The cone of light. */}
      <div className="absolute left-1/2 top-0 h-full w-[60rem] -translate-x-1/2 bg-[conic-gradient(from_0deg_at_50%_0%,transparent_148deg,rgba(241,221,178,0.32)_180deg,transparent_212deg)] blur-xl" />
      {/* A few faint rays that slowly breathe. */}
      {[-14, -5, 6, 15].map((deg, i) => (
        <div
          key={deg}
          className="absolute left-1/2 top-0 h-[30rem] w-16 origin-top bg-gradient-to-b from-[#f1ddb2]/25 to-transparent blur-md motion-safe:animate-ray"
          style={{ transform: `translateX(-50%) rotate(${deg}deg)`, animationDelay: `${i * 1.4}s` }}
        />
      ))}
      {/* The lamp itself: a bright line with a glow under it. */}
      <div className="absolute left-1/2 top-0 h-24 w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f1ddb2]/40 blur-3xl" />
      <div className="absolute left-1/2 top-0 h-px w-[24rem] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#ffe7b8] to-transparent" />
    </div>
  );
}

export default function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[#0f1d18] px-6 pb-24 pt-28 text-white sm:px-8 sm:pb-32 sm:pt-36">
      <Lamp />
      <Grain opacity={0.07} />
      <Reveal className="relative mx-auto max-w-3xl text-center">
        <h2 className={`${display.className} mx-auto max-w-2xl bg-gradient-to-b from-white to-[#e9dcc2] bg-clip-text text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-transparent sm:text-6xl`}>
          You&apos;ve carried it alone long enough.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/70">
          Take the first step today. It takes a few minutes to choose a plan and a therapist
          {sessionFrom ? `, and sessions start at ${sessionFrom}` : ""}.
        </p>
        <Magnetic className="mt-10">
          <Link
            href="/#pricing"
            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#f8f1e3] px-9 py-4 text-base font-semibold text-[#1d382f] shadow-[0_0_60px_-12px_rgba(241,221,178,0.6)] transition hover:bg-white"
          >
            <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-emerald-900/10 to-transparent motion-safe:animate-shine" aria-hidden />
            Book your first session
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
        </Magnetic>
      </Reveal>
    </section>
  );
}
