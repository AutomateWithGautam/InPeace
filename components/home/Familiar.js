import { display, Eyebrow } from "./theme";
import Marquee from "@/components/motion/Marquee";
import Reveal from "@/components/motion/Reveal";

// Everyday ways people describe what they're carrying, so a visitor can find themselves here.
const FEELINGS = [
  { emoji: "🌙", text: "Overthinking at 2 a.m., replaying every conversation" },
  { emoji: "💼", text: "Running on empty at work, and it follows you home" },
  { emoji: "🏠", text: "Tension at home, and no one you can say it to" },
  { emoji: "🌧️", text: "Feeling low for weeks without knowing why" },
  { emoji: "📚", text: "Exam, career or family pressure piling up" },
  { emoji: "🏙️", text: "Lonely in a new city, even with people around" },
  { emoji: "💔", text: "A breakup or loss you haven't made sense of" },
  { emoji: "⚡", text: "Anxious, restless, always waiting for something to go wrong" },
];

export default function Familiar() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Sound familiar?</Eyebrow>
          <h2 className={`${display.className} mt-4 text-3xl font-medium leading-tight text-[#1e2d2a] sm:text-[2.6rem]`}>
            You don&apos;t have to wait until it&apos;s &ldquo;bad enough&rdquo;.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#46574f]">
            Most people start therapy because something has felt heavy for a while. If any of these sound like you,
            talking to someone can help.
          </p>
        </Reveal>
      </div>

      {/* Two rows drifting in opposite directions (each long enough to fill wide screens);
          pauses on hover, and with reduced motion only the first row shows, wrapped. */}
      <div className="mt-12 space-y-3">
        {[FEELINGS, [...FEELINGS.slice(4), ...FEELINGS.slice(0, 4)]].map((row, r) => (
          <Marquee key={r} reverse={r === 1} duration={r === 1 ? 70 : 60} className={r === 1 ? "motion-reduce:hidden" : ""}>
            {row.map((f) => (
              <div
                key={f.text}
                className="flex w-[19rem] shrink-0 items-start gap-3 rounded-2xl bg-[#f8f4ec] p-5 text-[15px] leading-snug text-[#1e2d2a] ring-1 ring-[#eadfca] sm:w-[22rem]"
              >
                <span className="text-2xl leading-none" aria-hidden>
                  {f.emoji}
                </span>
                {f.text}
              </div>
            ))}
          </Marquee>
        ))}
      </div>

      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <p className="mt-10 text-center text-[15px] text-[#46574f]">
          You don&apos;t need the right words or a diagnosis to start. Your therapist will help with that.
        </p>
      </div>
    </section>
  );
}
