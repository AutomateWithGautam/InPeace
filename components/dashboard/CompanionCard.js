"use client";

import Link from "next/link";
import { Icon, display } from "./ui";
import { openCompanion } from "./CompanionWidget";

// Entry point to the AI wellness companion, with the plan's message allowance.
export default function CompanionCard({ companion }) {
  if (!companion) return null;
  const free = companion.tier === "free";
  const left =
    companion.period === "total"
      ? `${companion.remaining} free message${companion.remaining === 1 ? "" : "s"} left`
      : `${companion.remaining} of ${companion.limit} messages left today`;

  return (
    <section
      id="companion"
      className="relative flex scroll-mt-20 lg:scroll-mt-6 flex-col overflow-hidden rounded-[28px] bg-gradient-to-br from-[#8d82df] via-[#7c72d4] to-[#5b52b5] p-6 text-white shadow-[0_8px_24px_-12px_rgba(91,82,181,0.6)]"
    >
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
      <span aria-hidden className="pointer-events-none absolute -bottom-16 right-10 h-32 w-32 rounded-full bg-white/5" />
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">{Icon.sparkle("h-6 w-6")}</span>
      <h2 className={`${display.className} mt-4 text-2xl leading-tight`}>Your wellness companion</h2>
      <p className="mt-2 text-sm leading-relaxed text-white/85">
        Talk things through any time of day. It remembers your check-ins and habits, and it&apos;s private to you.
      </p>
      <p className="mt-4 inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
        {companion.label} · {left}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        <button
          type="button"
          onClick={openCompanion}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#4a3fa8] transition hover:bg-white/90"
        >
          {companion.started ? "Continue talking" : "Start talking"} {Icon.arrow()}
        </button>
        {free && (
          <Link href="/#pricing" className="rounded-full px-3 py-2.5 text-sm font-medium text-white/90 underline-offset-2 hover:underline">
            See plans
          </Link>
        )}
      </div>
      <p className="mt-4 text-[11px] leading-snug text-white/70">An AI companion, not a therapist. In a crisis, call your local emergency number (India: Tele-MANAS 14416).</p>
    </section>
  );
}
