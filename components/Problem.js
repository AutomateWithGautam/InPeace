"use client";

import { Fraunces } from "next/font/google";
import config from "@/config";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

/** Compact copy — WHO + survey context (see Sapien Labs reports for exact figures) */
const PROOF_POINTS = [
  { k: "~1B+", t: "live with a mental health condition", s: "WHO" },
  { k: "75%+", t: "who need care may never receive it", s: "WHO gap" },
  { k: "Leading", t: "cause of disability worldwide", s: "Global burden" },
];

/**
 * Average MHQ scores (aggregate index on ~0–200 scale, Sapien Labs / Global Mind Project).
 * Update from the latest Mental State of the World or country reports — illustrative placeholders.
 * @see https://sapienlabs.org/mhq/
 */
const MHQ_SCORE_INDIA_UNDER_30 = 38;
const MHQ_SCORE_GLOBAL_18_34 = 36;

const JourneyStep = ({ icon, title, body }) => (
  <div className="flex w-full max-w-[240px] flex-col items-center gap-3 text-center">
    <div
      className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-[0_8px_24px_-12px_rgba(30,60,50,0.18)] ring-1 ring-emerald-900/[0.06]"
      aria-hidden
    >
      {icon}
    </div>
    <h3 className="text-[15px] font-semibold leading-snug text-[#1e2d2a] sm:text-base">
      {title}
    </h3>
    <p className="text-sm leading-relaxed text-[#3d4f4c]/88">{body}</p>
  </div>
);

const Arrow = ({ className = "" }) => (
  <div className={`flex shrink-0 text-emerald-700/30 ${className}`} aria-hidden>
    <svg className="h-7 w-7 md:h-5 md:w-5 md:rotate-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z" />
    </svg>
  </div>
);

const Problem = () => {
  return (
    <section className="relative overflow-hidden py-20 md:py-24">
      <div
        className="absolute inset-0 bg-[linear-gradient(165deg,#f7faf8_0%,#f0f5f3_38%,#eef4f8_100%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-20 top-1/3 h-64 w-64 rounded-full bg-sky-200/30 blur-3xl"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-4xl px-6 sm:px-8">
        {/* Intro */}
        <div className="text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-900/50">
            Why {config.appName}
          </p>
          <h2
            className={`${display.className} text-[1.85rem] font-medium leading-[1.18] tracking-tight text-[#1e2d2a] sm:text-4xl md:text-[2.65rem]`}
          >
            The need is{" "}
            <span className="text-emerald-800/95">real</span>
            <span className="text-[#1e2d2a]/70"> — </span>
            support shouldn&apos;t be rare.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[#3d4f4c]/92 sm:text-base">
            Stress and burnout don&apos;t wait for office hours. We built online care
            and community so help isn&apos;t limited by waitlists, stigma, or where you
            live.
          </p>
        </div>

        {/* Single proof surface: context + MHQ */}
        <div className="mx-auto mt-12 rounded-[2rem] border border-emerald-900/[0.07] bg-white/70 p-8 shadow-[0_24px_60px_-28px_rgba(25,55,45,0.2)] ring-1 ring-white/60 backdrop-blur-sm sm:p-10 md:mt-14">
          {/* WHO-style facts — one row, no heavy cards */}
          <div className="flex flex-col gap-6 border-b border-emerald-900/[0.08] pb-8 md:flex-row md:items-start md:justify-between md:gap-8 md:pb-10">
            {PROOF_POINTS.map((p) => (
              <div key={p.t} className="flex-1 text-center md:text-left">
                <p className="font-mono text-lg font-semibold tabular-nums text-emerald-900 sm:text-xl">
                  {p.k}
                </p>
                <p className="mt-1 text-sm leading-snug text-[#1e2d2a]/88">{p.t}</p>
                <p className="mt-2 text-[10px] font-medium uppercase tracking-wider text-[#5c6e6a]/65">
                  {p.s}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs leading-relaxed text-[#5c6e6a]/90 sm:text-left">
            <abbr title="Mental Health Quotient" className="cursor-help font-medium text-emerald-900/90 no-underline">
              MHQ
            </abbr>{" "}
            is Sapien Labs&apos; aggregate mind-health index (typically shown on a ~0–200
            scale). The numbers below are{" "}
            <span className="font-medium text-[#1e2d2a]/80">average scores</span>, not
            percentages.{" "}
            <a
              href="https://sapienlabs.org/mhq/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-800 underline decoration-emerald-800/25 underline-offset-2"
            >
              How MHQ is scored
            </a>
          </p>

          <div className="mt-6 grid gap-8 sm:grid-cols-2 sm:gap-10">
            <div className="text-center sm:text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-900/45">
                India · under 30
              </p>
              <p className="mt-1 text-[11px] text-[#5c6e6a]/75">Average MHQ score</p>
              <p className="mt-2 flex items-baseline justify-center gap-1 sm:justify-start">
                <span className="font-mono text-5xl font-semibold tabular-nums tracking-tight text-emerald-900 md:text-6xl">
                  {MHQ_SCORE_INDIA_UNDER_30}
                </span>
                <span className="text-lg font-medium text-emerald-800/70">/200</span>
              </p>
              <p className="mt-2 text-sm text-[#3d4f4c]/85">
                Illustrative — align with latest India / youth tables (
                <a
                  href="https://sapienlabs.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-800 underline decoration-emerald-800/25 underline-offset-2"
                >
                  Sapien Labs
                </a>
                ).
              </p>
            </div>
            <div className="text-center sm:border-l sm:border-emerald-900/[0.08] sm:pl-10 sm:text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-900/45">
                Global · ages 18–34
              </p>
              <p className="mt-1 text-[11px] text-[#5c6e6a]/75">Average MHQ score</p>
              <p className="mt-2 flex items-baseline justify-center gap-1 sm:justify-start">
                <span className="font-mono text-5xl font-semibold tabular-nums tracking-tight text-[#1e2d2a] md:text-6xl">
                  {MHQ_SCORE_GLOBAL_18_34}
                </span>
                <span className="text-lg font-medium text-[#3d4f4c]/60">/200</span>
              </p>
              <p className="mt-2 text-sm text-[#3d4f4c]/85">
                Global Mind Project /{" "}
                <a
                  href="https://mentalstateoftheworld.report/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-800 underline decoration-emerald-800/25 underline-offset-2"
                >
                  Mental State of the World
                </a>
                .
              </p>
            </div>
          </div>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-[11px] leading-relaxed text-[#5c6e6a]/80">
          MHQ scores are research indicators, not a diagnosis. Values are illustrative
          until you replace them from the latest Sapien Labs tables. If you&apos;re in
          crisis, contact local emergency services or a crisis line.
        </p>

        {/* Journey */}
        <div className="mx-auto mt-16 max-w-3xl border-t border-emerald-900/10 pt-12 text-center md:mt-20 md:pt-14">
          <p className="mb-8 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-900/45">
            Sound familiar?
          </p>
          <div className="flex flex-col items-center justify-center gap-9 md:flex-row md:items-start md:gap-6 lg:gap-10">
            <JourneyStep
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                  />
                </svg>
              }
              title="Everything feels urgent"
              body="You&apos;re running on empty — with nowhere honest to unload."
            />
            <Arrow className="rotate-90 md:rotate-0" />
            <JourneyStep
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
              title="Help feels out of reach"
              body="Waitlists, cost, or fear of judgment — so you stay quiet."
            />
            <Arrow className="rotate-90 md:rotate-0" />
            <JourneyStep
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                </svg>
              }
              title="You still deserve support"
              body="Care that fits your life — not the other way around."
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Problem;
