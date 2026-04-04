"use client";

import { useRouter } from "next/navigation";
import { PRICING_SECTION_ID } from "@/lib/pricingHighlight";

export default function HeroJoinCommunityButton({ subscriptionLine }) {
  const router = useRouter();

  const goToCommunityPricing = () => {
    router.push("/");
    window.setTimeout(() => {
      document
        .getElementById(PRICING_SECTION_ID)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  };

  return (
    <button
      type="button"
      onClick={goToCommunityPricing}
      className="btn btn-primary h-auto min-h-12 rounded-full border-0 px-8 py-3 shadow-lg shadow-primary/20 transition hover:shadow-xl hover:shadow-primary/25"
      aria-label="Join community — view Community Care pricing"
    >
      <span className="flex flex-col items-center gap-0.5 leading-tight sm:items-start">
        <span>Join Community</span>
        {subscriptionLine ? (
          <span className="text-xs font-normal opacity-90">{subscriptionLine}</span>
        ) : null}
      </span>
    </button>
  );
}
