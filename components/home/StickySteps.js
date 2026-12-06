"use client";

import { useEffect, useRef, useState } from "react";
import { Phone } from "./Devices";
import { QuestionScreen, TherapistScreen, BookScreen } from "./StepScreens";
import { display } from "./theme";

const STEPS = [
  {
    title: "Tell us what's going on",
    body: "Pick a plan, then answer a few short questions. There are no right or wrong answers.",
    Screen: QuestionScreen,
  },
  {
    title: "Choose your therapist",
    body: "Read real profiles: what they help with, their languages and experience. Pick who feels right.",
    Screen: TherapistScreen,
  },
  {
    title: "Book a time that suits you",
    body: "Pay securely, then pick a slot on your therapist's calendar. You get a private Google Meet link.",
    Screen: BookScreen,
  },
];

/**
 * Steps on the left scroll past a phone that stays in view on the right and changes to
 * match the step you're reading. On phones each step simply shows its own screen.
 */
export default function StickySteps() {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number(e.target.dataset.i));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="relative mt-14 lg:grid lg:grid-cols-[1fr_22rem] lg:gap-20">
      <ol className="relative">
        {/* The line fills up as you move through the steps. */}
        <div className="absolute bottom-10 left-7 top-10 hidden w-px bg-emerald-900/10 lg:block" aria-hidden>
          <div
            className="w-px bg-gradient-to-b from-emerald-700 to-[#9cb88a] transition-[height] duration-700 ease-out"
            style={{ height: `${(active / (STEPS.length - 1)) * 100}%` }}
          />
        </div>

        {STEPS.map((s, i) => (
          <li
            key={s.title}
            ref={(el) => (refs.current[i] = el)}
            data-i={i}
            className="relative flex flex-col gap-6 py-8 lg:min-h-[62vh] lg:justify-center lg:py-0"
          >
            <div className={`flex gap-6 transition-opacity duration-500 ${active === i ? "lg:opacity-100" : "lg:opacity-35"}`}>
              <span
                className={`${display.className} relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl ring-8 ring-[#f8f4ec] transition-colors duration-500 ${
                  active >= i ? "bg-[#1d382f] text-white shadow-[0_10px_30px_-10px_rgba(29,56,47,0.6)]" : "bg-white text-[#1d382f] ring-[#f8f4ec]"
                }`}
              >
                {i + 1}
              </span>
              <div className="max-w-md pt-2">
                <h3 className={`${display.className} text-2xl font-medium text-[#1e2d2a] sm:text-[1.75rem]`}>{s.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-[#46574f]">{s.body}</p>
              </div>
            </div>
            {/* Phones and tablets: each step shows its own screen. */}
            <Phone className="mx-auto h-[35rem] w-[18rem] max-w-full lg:hidden">
              <s.Screen />
            </Phone>
          </li>
        ))}
      </ol>

      <div className="hidden lg:block">
        <div className="sticky top-[calc(50vh-17.5rem)]">
          <div className="pointer-events-none absolute -inset-10 rounded-full bg-[#f1ddb2]/50 blur-3xl" aria-hidden />
          <Phone className="relative h-[35rem] w-[18rem]">
            <div className="relative h-[calc(100%-1.75rem)]">
              {STEPS.map((s, i) => (
                <div
                  key={s.title}
                  aria-hidden={active !== i}
                  className={`absolute inset-0 transition-all duration-500 ease-out ${
                    active === i ? "translate-y-0 opacity-100" : i < active ? "-translate-y-4 opacity-0" : "translate-y-4 opacity-0"
                  }`}
                >
                  <s.Screen />
                </div>
              ))}
            </div>
          </Phone>
        </div>
      </div>
    </div>
  );
}
