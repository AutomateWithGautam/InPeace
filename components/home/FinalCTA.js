import Link from "next/link";
import { display, sessionFrom } from "./theme";
import Reveal from "@/components/motion/Reveal";

export default function FinalCTA() {
  return (
    <section className="bg-[#f8f4ec] px-6 py-20 sm:px-8 sm:py-24">
      <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#1d382f] via-[#264a3c] to-[#33604c] px-8 py-16 text-center text-white sm:px-16">
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-[36rem] rounded-full bg-[#f1ddb2]/25 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -top-24 right-0 h-56 w-80 rounded-full bg-[#9cb88a]/20 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff14_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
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
            className="relative mt-8 inline-flex items-center gap-2 overflow-hidden rounded-full bg-white px-8 py-4 text-base font-semibold text-[#1d382f] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#f1ddb2]"
          >
            <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-emerald-900/10 to-transparent motion-safe:animate-shine" aria-hidden />
            Book your first session <span aria-hidden>→</span>
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
