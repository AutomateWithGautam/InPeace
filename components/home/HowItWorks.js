import Link from "next/link";
import { display, Eyebrow, Check } from "./theme";
import Reveal from "@/components/motion/Reveal";

const STEPS = [
  {
    n: "1",
    title: "Tell us what's going on",
    body: "Pick a plan, then answer a few short questions. There are no right or wrong answers.",
  },
  {
    n: "2",
    title: "Choose your therapist",
    body: "Read real profiles: what they help with, their languages and experience. Pick who feels right.",
  },
  {
    n: "3",
    title: "Book a time that suits you",
    body: "Pay securely, then pick a slot on your therapist's calendar. You get a private Google Meet link.",
  },
];

const FIRST_SESSION = [
  {
    when: "Before",
    text: "Your therapist reads your questionnaire, so you don't have to start from zero.",
  },
  {
    when: "During",
    text: "40 minutes, one-to-one, at your pace, from anywhere you can talk privately.",
  },
  {
    when: "After",
    text: "A short summary and next steps on your dashboard, so you leave with a plan.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-[#f8f4ec] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>How it works</Eyebrow>
          <h2 className={`${display.className} mt-4 text-3xl font-medium leading-tight text-[#1e2d2a] sm:text-[2.6rem]`}>
            From &ldquo;I can&apos;t do this alone&rdquo; to your first session.
          </h2>
        </div>

        <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden h-0.5 bg-gradient-to-r from-emerald-900/5 via-emerald-700/40 to-emerald-900/5 md:block" aria-hidden />
          {STEPS.map((s, idx) => (
            <Reveal as="li" key={s.n} delay={idx * 120} className="relative flex flex-col items-center text-center">
              <span className={`${display.className} relative flex h-14 w-14 items-center justify-center rounded-full bg-[#1d382f] text-2xl text-white shadow-[0_10px_30px_-10px_rgba(29,56,47,0.6)] ring-8 ring-[#f8f4ec]`}>
                {s.n}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-[#1e2d2a]">{s.title}</h3>
              <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-[#46574f]">{s.body}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-16 overflow-hidden rounded-[2rem] bg-white ring-1 ring-[#eadfca] lg:grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-[#1d382f] p-8 text-white sm:p-10">
            <Eyebrow light>Your first session</Eyebrow>
            <h3 className={`${display.className} mt-3 text-2xl leading-snug sm:text-3xl`}>Not sure what to expect? Here&apos;s exactly what happens.</h3>
            <p className="mt-4 text-[15px] leading-relaxed text-white/75">
              Nervous before a first session is normal. There&apos;s nothing to prepare and nothing you have to share before
              you&apos;re ready.
            </p>
            <Link href="/#pricing" className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#1d382f] transition hover:bg-[#f1ddb2]">
              See plans <span aria-hidden>→</span>
            </Link>
          </div>
          <ul className="divide-y divide-[#efe7d6] p-4 sm:p-6">
            {FIRST_SESSION.map((f) => (
              <li key={f.when} className="flex gap-4 p-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                  <Check />
                </span>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">{f.when}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#1e2d2a]">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
