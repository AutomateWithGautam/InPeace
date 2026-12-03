"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import config from "@/config";

// Shown instead of a checkout step when the signed-in member already has the plan
// (or a plan that includes it). Offers the dashboard and, where it makes sense, an upgrade.
export default function PlanAlreadyActive({ reason, currentPlan, onUpgrade }) {
  const router = useRouter();
  const advanced = config.stripe.plans.find((p) => p.name === "Advanced Care");

  const upgrade = () => {
    sessionStorage.setItem("selectedPriceId", advanced.priceId);
    if (onUpgrade) onUpgrade(advanced);
    else router.push("/questionnaire");
  };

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
          : currentPlan === "Community Care"
            ? "Your community access is on your dashboard. Want sessions with a therapist too? You can upgrade."
            : reason}
      </p>

      <div className="mt-7 flex flex-col gap-3">
        <Link
          href="/dashboard"
          className="w-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:shadow-xl"
        >
          Go to my dashboard
        </Link>
        {currentPlan === "Community Care" && advanced && (
          <button
            type="button"
            onClick={upgrade}
            className="w-full rounded-full border-2 border-emerald-900/10 bg-white py-3.5 text-sm font-semibold text-[#3d4f4c] transition hover:border-emerald-300/50 hover:bg-emerald-50/50"
          >
            Upgrade to Advanced Care
          </button>
        )}
      </div>
      {currentPlan === "Community Care" && (
        <p className="mx-auto mt-4 max-w-sm text-xs leading-relaxed text-[#5c6e6a]/70">
          Advanced Care includes the community. When it starts, your Community Care subscription is cancelled
          automatically, so you never pay for both.
        </p>
      )}
    </div>
  );
}
