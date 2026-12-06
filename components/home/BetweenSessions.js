import { display, Eyebrow } from "./theme";
import SpotlightCard from "@/components/motion/SpotlightCard";
import Reveal from "@/components/motion/Reveal";
import Grain from "@/components/motion/Grain";
import ActivityFeed from "./ActivityFeed";

const TOOLS = [
  {
    title: "Daily mood check-ins",
    body: "A few seconds a day. Over time you and your therapist can spot patterns: the days, people and habits that lift or drain you.",
    visual: (
      <div className="flex items-end gap-1.5" aria-hidden>
        {[40, 55, 35, 60, 72, 66, 80].map((h, i) => (
          <span key={i} className="w-4 rounded-t-md bg-[#9cb88a]" style={{ height: `${h * 0.6}px`, opacity: 0.45 + i * 0.08 }} />
        ))}
      </div>
    ),
  },
  {
    title: "Session notes you keep",
    body: "After every session your therapist adds a short summary and next steps, so the work continues after the call ends.",
    visual: (
      <div className="w-full space-y-2" aria-hidden>
        <span className="block h-2 w-3/4 rounded-full bg-white/30" />
        <span className="block h-2 w-full rounded-full bg-white/20" />
        <span className="block h-2 w-2/3 rounded-full bg-white/20" />
        <span className="mt-3 inline-block rounded-full bg-[#f1ddb2] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d382f]">Next step</span>
      </div>
    ),
  },
  {
    title: "Small daily habits",
    body: "Gentle routines like breathing, journalling and sleep you can tick off, to build steadiness between sessions.",
    visual: (
      <div className="space-y-2 text-sm text-white/85" aria-hidden>
        {["Breathe for 2 minutes", "Write 3 lines", "Phone down by 11"].map((t, i) => (
          <div key={t} className="flex items-center gap-2">
            <span className={`flex h-4 w-4 items-center justify-center rounded ${i < 2 ? "bg-[#9cb88a]" : "ring-1 ring-white/40"}`}>
              {i < 2 && <span className="h-1.5 w-1.5 rounded-sm bg-[#1d382f]" />}
            </span>
            {t}
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "A community that gets it",
    body: "A private, moderated space to talk with people going through similar things. Use a nickname if you prefer.",
    visual: (
      <div className="flex -space-x-2" aria-hidden>
        {["#f1ddb2", "#9cb88a", "#cfe0d3", "#e8b89a"].map((c) => (
          <span key={c} className="h-9 w-9 rounded-full ring-2 ring-[#1d382f]" style={{ background: c }} />
        ))}
        <span className="flex h-9 items-center rounded-full bg-white/15 px-3 text-xs text-white ring-2 ring-[#1d382f]">+ you</span>
      </div>
    ),
  },
];

export default function BetweenSessions() {
  return (
    <section className="relative overflow-hidden bg-[#1d382f] py-20 text-white sm:py-28">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-[#9cb88a]/15 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-[#f1ddb2]/10 blur-3xl" aria-hidden />
      <Grain opacity={0.06} />
      <div className="relative mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <Reveal className="max-w-2xl">
          <Eyebrow light>Between sessions</Eyebrow>
          <h2 className={`${display.className} mt-4 text-3xl font-medium leading-tight sm:text-[2.6rem]`}>
            Your session is 40 minutes. Life happens in between.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/75">
            Your Reliefy space keeps you steady between calls, with simple tools you&apos;ll actually use.
          </p>
        </Reveal>
        <Reveal delay={150}>
          <ActivityFeed />
        </Reveal>
        </div>

        {/* Bento layout: wide, narrow / narrow, wide. */}
        <div className="mt-16 grid gap-4 md:grid-cols-5">
          {TOOLS.map((t, idx) => (
            <Reveal key={t.title} delay={(idx % 2) * 120} className={idx === 0 || idx === 3 ? "md:col-span-3" : "md:col-span-2"}>
              <SpotlightCard className="h-full rounded-3xl bg-white/[0.06] ring-1 ring-white/10 transition hover:bg-white/[0.08]">
                <div className="flex h-full flex-col justify-between gap-6 p-7">
                  <div className="flex h-14 items-end">{t.visual}</div>
                  <div>
                    <h3 className="text-lg font-semibold">{t.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-white/70">{t.body}</p>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
