"use client";

import config from "@/config";
import { formatPlanPrice } from "@/lib/formatCurrency";
import { PRICING_SECTION_ID } from "@/lib/pricingHighlight";
import ButtonCashfreeCheckout from "./ButtonCashfreeCheckout";

const COMMUNITY_PLAN_NAME = "Community Care";

export default function Pricing() {
  return (
    <section
      className="relative overflow-hidden scroll-mt-20"
      id={PRICING_SECTION_ID}
    >
      <div
        className="absolute inset-0 bg-[linear-gradient(180deg,#eef5f2_0%,#f7faf8_40%,#f4f7fb_100%)]"
        aria-hidden
      />
      <div
        className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-teal-200/20 blur-3xl"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-24 sm:px-8">
        <div className="mb-16 text-center md:mb-20">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-900/50">
            Pricing
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[#1e2d2a] md:text-4xl lg:text-5xl">
            Affordable Therapy Plans for a Healthier You
          </h2>
        </div>

        <div className="flex flex-col items-stretch justify-center gap-8 lg:flex-row lg:items-stretch">
          {config.stripe.plans.map((plan) => {
            const currency = plan.currency ?? "INR";

            return (
              <div
                key={plan.priceId}
                className="relative w-full max-w-lg flex-1"
              >
                {plan.isFeatured && (
                  <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2">
                    <span className="rounded-full bg-emerald-700 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-white shadow-lg shadow-emerald-900/20">
                      Popular
                    </span>
                  </div>
                )}

                {plan.isFeatured && (
                  <div
                    className="absolute -inset-px rounded-[1.25rem] bg-gradient-to-b from-emerald-500/80 to-teal-600/90 opacity-90"
                    aria-hidden
                  />
                )}

                <div
                  className={`relative z-[1] flex h-full flex-col gap-6 rounded-[1.25rem] p-8 lg:gap-8 ${
                    plan.isFeatured
                      ? "bg-white ring-1 ring-emerald-600/30"
                      : "border border-emerald-900/10 bg-white/90 shadow-[0_20px_50px_-24px_rgba(30,60,50,0.18)] backdrop-blur-sm"
                  }`}
                >
                  <div>
                    <p className="text-lg font-semibold text-[#1e2d2a] lg:text-xl">
                      {plan.name}
                    </p>
                    {plan.description && (
                      <p className="mt-2 text-sm leading-relaxed text-[#3d4f4c]/85">
                        {plan.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-end gap-2">
                    {plan.priceAnchor && (
                      <p className="relative text-lg text-[#5c6e6a]">
                        <span className="absolute inset-x-0 top-1/2 h-[1.5px] bg-[#5c6e6a]/50" />
                        {formatPlanPrice(plan.priceAnchor, currency)}
                      </p>
                    )}
                    <p className="text-4xl font-semibold tracking-tight text-[#1e2d2a] lg:text-5xl">
                      {formatPlanPrice(plan.price, currency)}
                    </p>
                    <span className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#5c6e6a]">
                      {plan.isSubscription ? "/month" : currency}
                    </span>
                  </div>

                  {plan.features && (
                    <ul className="flex flex-1 flex-col gap-3 text-[#3d4f4c]/95">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                            aria-hidden
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="leading-relaxed">{feature.name}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="space-y-2 border-t border-emerald-900/10 pt-2">
                    <ButtonCashfreeCheckout priceId={plan.priceId} />
                    <p className="text-center text-sm text-[#5c6e6a]/90">
                      {plan.name === COMMUNITY_PLAN_NAME
                        ? "Subscription"
                        : plan.name === "Advanced Care"
                          ? "Subscription or one-time payment"
                          : "One-time payment"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
