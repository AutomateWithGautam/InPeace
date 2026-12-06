"use client";

import Link from "next/link";

// Shown instead of a checkout step when the signed-in member already has the plan
// (or a plan that includes it), and points them to the dashboard.
export default function PlanAlreadyActive({ reason, currentPlan }) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100">
        <svg className="h-7 w-7 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-[#1e2d2a] sm:text-2xl">
        You&apos;re already on {currentPlan}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#5c6e6a]">
        {currentPlan === "Advanced Care"
          ? "It includes your therapy sessions and the community, so there's nothing more to buy. Everything is on your dashboard."
          : reason}
      </p>

      <div className="mt-7 flex flex-col gap-3">
        <Link
          href="/dashboard"
          className="w-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:shadow-xl"
        >
          Go to my dashboard
        </Link>
      </div>
    </div>
  );
}
