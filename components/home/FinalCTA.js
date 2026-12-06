import Link from "next/link";
import { display, sessionFrom } from "./theme";

export default function FinalCTA() {
  return (
    <section className="bg-[#f8f4ec] px-6 py-20 sm:px-8 sm:py-24">
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#1d382f] via-[#264a3c] to-[#33604c] px-8 py-16 text-center text-white sm:px-16">
        <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#f1ddb2]/25 blur-3xl" aria-hidden />
        <div className="relative">
          <h2 className={`${display.className} mx-auto max-w-2xl text-3xl font-medium leading-tight sm:text-[2.6rem]`}>
            You&apos;ve carried it alone long enough.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-white/80">
            Take the first step today. It takes a few minutes to choose a plan and a therapist
            {sessionFrom ? `, and sessions start at ${sessionFrom}` : ""}.
          </p>
          <Link
            href="/#pricing"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-semibold text-[#1d382f] shadow-lg transition hover:bg-[#f1ddb2]"
          >
            Book your first session <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
