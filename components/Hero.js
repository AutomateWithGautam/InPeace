import Image from "next/image";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import config from "@/config";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

/** Calm foggy forest — peace & breathing room, not fitness */
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1400&q=85";

const Hero = () => {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(165deg,#f7faf8_0%,#f2f7f5_45%,#eef4f8_100%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 top-0 h-[28rem] w-[28rem] rounded-full bg-emerald-200/35 blur-3xl sm:right-0"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-16 top-1/3 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-teal-100/50 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-12 px-6 py-16 sm:gap-14 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:gap-16 lg:py-24 xl:gap-24">
        <div className="flex max-w-xl flex-col items-center gap-8 text-center lg:max-w-[32rem] lg:items-start lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-900/55 sm:text-sm">
            Therapy &amp; community · 100% online
          </p>

          <h1
            className={`${display.className} text-[2.125rem] font-medium leading-[1.15] tracking-tight text-[#1e2d2a] sm:text-4xl md:text-5xl lg:text-[3.25rem] lg:leading-[1.12]`}
          >
            A gentler way to feel{" "}
            <span className="text-emerald-800/90">supported</span>, at your
            pace.
          </h1>

          <p className="max-w-md text-base leading-relaxed text-[#3d4f4c]/85 sm:text-lg">
            {config.appName} connects you with caring therapists, coaches, and
            a private peer community — so you never have to carry it all alone.
          </p>

          <div className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <Link
              href="/#pricing"
              className="btn btn-primary rounded-full border-0 px-8 shadow-lg shadow-primary/20 transition hover:shadow-xl hover:shadow-primary/25"
            >
              See plans
            </Link>
            <Link
              href="/#faq"
              className="btn btn-ghost rounded-full text-[#3d4f4c]/80 hover:bg-emerald-900/5"
            >
              Common questions
            </Link>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-[#5c6e6a]/80">
            Not a replacement for emergency care — if you&apos;re in crisis,
            please reach out to local emergency services or a crisis line.
          </p>
        </div>

        <div className="relative w-full max-w-lg lg:max-w-none lg:flex-1">
          <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[2rem] shadow-[0_25px_60px_-15px_rgba(30,60,50,0.18)] ring-1 ring-emerald-900/5 sm:aspect-[4/3] lg:aspect-[5/4]">
            <Image
              src={HERO_IMAGE}
              alt="Peaceful misty forest — a calm space to breathe and find clarity"
              className="h-full w-full object-cover object-center"
              priority
              width={1400}
              height={1120}
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/20 via-emerald-900/5 to-transparent"
              aria-hidden
            />
          </div>
          <div className="mt-4 flex items-center justify-center gap-2 text-center lg:justify-start lg:text-left">
            <span
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500/70"
              aria-hidden
            />
            <p className="text-xs text-[#5c6e6a]/75 sm:text-sm">
              Private sessions · Moderated community · Your space, your rhythm
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
