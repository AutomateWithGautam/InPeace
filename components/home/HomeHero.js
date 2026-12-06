import Link from "next/link";
import Image from "next/image";
import AuthScene from "@/components/AuthScene";
import RotatingWord from "@/components/motion/RotatingWord";
import BorderBeam from "@/components/motion/BorderBeam";
import BlurText from "@/components/motion/BlurText";
import Grain from "@/components/motion/Grain";
import Magnetic from "@/components/motion/Magnetic";
import DawnArc from "./DawnArc";
import { display, sessionFrom, Check } from "./theme";

// Photo by Priscilla Du Preez on Unsplash (Unsplash License: free for commercial use).
// Served from /public, no third-party image hosts. Set to null to fall back to the
// illustrated dawn scene.
const HERO_PHOTO = {
  src: "/images/hero.jpg",
  alt: "Two people holding hands across a table, one comforting the other",
};

const TRUST = [
  "Therapists whose licence we check",
  "1:1 on a private Google Meet link",
  sessionFrom && `Sessions from ${sessionFrom}`,
].filter(Boolean);

// Small product cards floating over the scene: what members actually see.
function FloatCard({ className, children }) {
  return (
    <div className={`absolute rounded-2xl bg-white/95 p-3.5 shadow-[0_18px_40px_-16px_rgba(16,33,27,0.45)] ring-1 ring-black/5 backdrop-blur ${className}`}>
      {children}
    </div>
  );
}

export default function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#fbf6ec] via-[#f8f0e2] to-[#f4e6d1]">
      {/* Dawn light: a warm arc rising behind the page, a couple of slow glows and grain. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <DawnArc className="left-1/2 top-[-6%] h-[64rem] w-[64rem] -translate-x-1/2 lg:left-[72%] lg:top-[-14%]" />
        <div className="absolute -left-40 top-10 h-[26rem] w-[26rem] rounded-full bg-[#f1ddb2]/50 blur-3xl motion-safe:animate-drift will-change-transform" />
        <div className="absolute right-[-8rem] bottom-0 h-96 w-96 rounded-full bg-[#9cb88a]/25 blur-3xl motion-safe:animate-drift-slow will-change-transform" />
        <Grain opacity={0.09} />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-28 lg:pt-20">
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-900/10">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
            Online therapy, wherever you are
          </p>

          <h1 className={`${display.className} mt-6 text-[2.6rem] font-medium leading-[1.04] tracking-[-0.02em] text-[#1e2d2a] sm:text-[3.4rem] lg:text-[4.1rem]`}>
            <BlurText text="Talk to someone who really" />
            <RotatingWord words={["listens.", "understands.", "gets it."]} className="italic text-emerald-800" />
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[#46574f] motion-safe:animate-blur-in [animation-delay:450ms] lg:mx-0">
            Private video sessions with a therapist you choose, from wherever you feel safe. Between sessions, daily
            check-ins and a caring community keep you going.
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 motion-safe:animate-blur-in [animation-delay:600ms] sm:flex-row sm:justify-center lg:justify-start">
            <Magnetic className="flex">
              <Link
                href="/#pricing"
                className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#1d382f] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-950/20 transition hover:bg-[#15291f] hover:shadow-xl"
              >
                <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent motion-safe:animate-shine" aria-hidden />
                Book your first session
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            </Magnetic>
            <Link
              href="/#how-it-works"
              className="inline-flex items-center justify-center rounded-full bg-white px-7 py-4 text-base font-semibold text-[#1e2d2a] ring-1 ring-emerald-900/15 transition hover:ring-emerald-900/30"
            >
              How it works
            </Link>
          </div>

          <ul className="mt-8 motion-safe:animate-blur-in [animation-delay:750ms] flex flex-col items-center gap-2.5 text-sm text-[#46574f] sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6 lg:justify-start">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                  <Check className="h-3 w-3" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md motion-safe:animate-blur-in [animation-delay:300ms] lg:max-w-none">
          <BorderBeam rounded="rounded-[2.25rem]" className="shadow-[0_40px_80px_-30px_rgba(16,33,27,0.55)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.2rem] bg-[#1d382f] sm:aspect-[5/5]">
              {HERO_PHOTO ? (
                <>
                  <Image src={HERO_PHOTO.src} alt={HERO_PHOTO.alt} fill priority sizes="(min-width: 1024px) 34rem, 90vw" className="object-cover" />
                  {/* Warm the photo slightly so it sits in the page's dawn palette. */}
                  <div className="absolute inset-0 bg-[#f3d6a8]/30 mix-blend-multiply" aria-hidden />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1d382f]/40 via-transparent to-[#f1ddb2]/15" aria-hidden />
                </>
              ) : (
                <AuthScene />
              )}
            </div>
          </BorderBeam>

          <FloatCard className="-left-3 top-8 w-52 motion-safe:animate-float sm:-left-8">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">Session booked</p>
            <p className="mt-1 text-sm font-semibold text-[#1e2d2a]">Thursday · 7:00 PM</p>
            <p className="mt-0.5 text-xs text-[#5c6e6a]">40 min · Google Meet</p>
          </FloatCard>

          <FloatCard className="-right-3 top-[60%] w-48 sm:top-[42%] motion-safe:animate-float-late sm:-right-8">
            <p className="text-xs text-[#5c6e6a]">How are you feeling today?</p>
            <div className="mt-2 flex justify-between text-xl" aria-hidden>
              <span className="opacity-40">😔</span>
              <span className="opacity-40">😐</span>
              <span className="rounded-full bg-emerald-100 px-1">🙂</span>
              <span className="opacity-40">😊</span>
            </div>
          </FloatCard>

          <FloatCard className="-bottom-6 left-6 right-6 sm:left-10 sm:right-auto sm:w-72">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">After your session</p>
            <p className="mt-1 text-sm leading-snug text-[#1e2d2a]">
              A short summary and next steps from your therapist, on your dashboard.
            </p>
          </FloatCard>
        </div>
      </div>
    </section>
  );
}
