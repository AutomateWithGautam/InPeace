"use client";

import { motion } from "framer-motion";
import config from "@/config";
import { formatPlanPrice } from "@/lib/formatCurrency";
import { PRICING_SECTION_ID } from "@/lib/pricingHighlight";
import ButtonCashfreeCheckout from "./ButtonCashfreeCheckout";
import { useMyPlans } from "@/lib/useMyPlans";
import { display } from "@/components/home/theme";

const cardFade = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0 },
};

export default function Pricing() {
  // Signed-in members see their current plan instead of a second "Get Started".
  const { me } = useMyPlans();
  const plans = config.stripe.plans;

  return (
    <section className="relative overflow-hidden" aria-label="Pricing">
      {/* Background */}
      <div className="absolute inset-0 bg-[#f8f4ec]" aria-hidden />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-60 -top-40 h-[600px] w-[600px] rounded-full bg-gradient-to-br from-emerald-100/50 via-teal-50/25 to-transparent blur-[100px]" />
        <div className="absolute -right-40 bottom-20 h-[500px] w-[500px] rounded-full bg-gradient-to-tl from-[#f1ddb2]/40 via-amber-50/20 to-transparent blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-20 sm:px-8 lg:py-28">

        {/* ─── Header ─── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 text-center lg:mb-16"
        >
          <span className="inline-block rounded-full border border-[#1e2d2a]/8 bg-white px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#1e2d2a]/50 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            Therapy Plans
          </span>

          <h2 className={`${display.className} mx-auto mt-8 max-w-2xl text-4xl font-medium leading-[1.1] tracking-tight text-[#1e2d2a] sm:text-5xl`}>
            Choose how you&apos;d like to start
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-base leading-[1.7] text-[#3d4f4c]">
            No hidden fees. Cancel anytime. Start with what feels right
            for you and upgrade whenever you&apos;re ready.
          </p>
        </motion.div>

        {/* ─── Value props strip ─── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mx-auto mb-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 lg:mb-16"
        >
          {[
            { icon: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>, text: "No waitlists" },
            { icon: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>, text: "No judgment" },
            { icon: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>, text: "100% online" },
            { icon: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>, text: "Start in minutes" },
            { icon: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>, text: "Switch therapist free" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2 text-[13px] font-medium text-[#5c6e6a]">
              <span className="text-emerald-600">{item.icon}</span>
              {item.text}
            </div>
          ))}
        </motion.div>

        {/* ─── Pricing cards ───
            "/#pricing" links land here, on the plans themselves, rather than on the heading
            above them. The scroll margin clears the sticky header and the featured card,
            which sticks out above the row on large screens. */}
        <motion.div
          id={PRICING_SECTION_ID}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
          transition={{ staggerChildren: 0.12, delayChildren: 0.08 }}
          className="mx-auto flex max-w-[58rem] scroll-mt-24 flex-col items-stretch justify-center gap-6 lg:scroll-mt-32 lg:flex-row lg:items-center"
        >
          {plans.map((plan) => {
            const currency = plan.currency ?? "INR";
            const isFeatured = !!plan.isFeatured;

            return (
              <motion.div
                key={plan.priceId}
                variants={cardFade}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                whileHover={isFeatured ? {} : { y: -6, transition: { duration: 0.35, ease: "easeOut" } }}
                className={`relative flex w-full flex-1 flex-col overflow-hidden transition-shadow duration-500 ${
                  isFeatured
                    ? "order-first rounded-[1.75rem] bg-[#1a2b28] text-white shadow-[0_32px_72px_-16px_rgba(26,43,40,0.35)] lg:order-none lg:-my-6 lg:z-10"
                    : "rounded-2xl border border-[#e4e9e6] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_48px_-12px_rgba(26,43,40,0.1)] hover:border-[#d0d8d3]"
                }`}
              >
                {/* A thin light travelling around the featured card's border. */}
                {isFeatured && <div className="beam-border rounded-[1.75rem]" aria-hidden />}

                {/* Inner glow for featured card */}
                {isFeatured && (
                  <div className="pointer-events-none absolute inset-0 rounded-[1.75rem]" aria-hidden>
                    <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-emerald-500/8" />
                    <div className="absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-teal-400/6" />
                  </div>
                )}

                <div className={`relative flex flex-1 flex-col ${
                  isFeatured ? "px-9 py-10 lg:px-10 lg:py-12" : "px-8 py-9 lg:px-9 lg:py-10"
                }`}>

                  {/* Badge + plan name */}
                  <div className="flex items-center justify-between">
                    <p className={`text-[13px] font-bold uppercase tracking-[0.08em] ${
                      isFeatured ? "text-emerald-400/80" : "text-[#5c6e6a]/55"
                    }`}>
                      {plan.name}
                    </p>
                    {isFeatured && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white/60 ring-1 ring-white/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.5)] animate-pulse" />
                        {plan.featuredLabel || "Recommended"}
                      </span>
                    )}
                  </div>

                  {/* Price block */}
                  <div className="mt-6 mb-1">
                    <div className="flex items-baseline gap-2">
                      {plan.priceAnchor && (
                        <span className={`relative text-lg font-medium ${isFeatured ? "text-white/25" : "text-[#5c6e6a]/35"}`}>
                          <span className={`absolute inset-x-[-2px] top-[52%] h-[1.5px] ${isFeatured ? "bg-white/30" : "bg-red-400/40"}`} />
                          {formatPlanPrice(plan.priceAnchor, currency)}
                        </span>
                      )}
                      <span className={`text-[3.25rem] font-extrabold tracking-[-0.03em] leading-none ${
                        isFeatured ? "text-white" : "text-[#1a2b28]"
                      }`}>
                        {formatPlanPrice(plan.price, currency)}
                      </span>
                    </div>
                    <p className={`mt-2 text-[13px] font-medium ${isFeatured ? "text-white/40" : "text-[#5c6e6a]/45"}`}>
                      {plan.isSubscription ? "Per Month" : "One-time payment"}
                    </p>
                  </div>

                  {/* Divider */}
                  <div className={`my-6 h-px ${isFeatured ? "bg-white/8" : "bg-[#e4e9e6]"}`} />

                  {/* Description */}
                  {plan.description && (
                    <p className={`mb-6 text-[13px] leading-[1.65] ${
                      isFeatured ? "text-white/55" : "text-[#5c6e6a]/60"
                    }`}>
                      {plan.description}
                    </p>
                  )}

                  {/* Features */}
                  {plan.features && (
                    <ul className="flex flex-1 flex-col gap-4">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className={`mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] ${
                            isFeatured ? "bg-emerald-400/15" : "bg-emerald-50 ring-1 ring-emerald-100"
                          }`}>
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={3}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className={`h-[10px] w-[10px] ${isFeatured ? "text-emerald-400" : "text-emerald-600"}`}
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                          <span className={`text-[13px] leading-[1.5] ${
                            isFeatured ? "text-white/70" : "text-[#3d4f4c]/75"
                          }`}>
                            {feature.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* CTA */}
                  <div className="mt-10">
                    <ButtonCashfreeCheckout
                      priceId={plan.priceId}
                      planName={plan.name}
                      me={me}
                      variant={isFeatured ? "dark" : "default"}
                    />
                    <p className={`mt-4 text-center text-[11px] font-medium ${
                      isFeatured ? "text-white/25" : "text-[#5c6e6a]/35"
                    }`}>
                      {plan.isSubscription
                        ? "Monthly subscription · Cancel anytime"
                        : "One-time payment · No commitment"}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* ─── Guarantee callout ─── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mx-auto mt-14 max-w-xl"
        >
          <div className="flex items-start gap-4 rounded-2xl border border-emerald-200/50 bg-white px-6 py-5 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
              <svg className="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1a2b28]">Fair refunds on sessions</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#5c6e6a]">
                Cancel at least 24 hours before a session, or if your therapist can’t make it, and you get your money back.
              </p>
            </div>
          </div>
        </motion.div>

        {/* ─── Trust bar ─── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-12 gap-y-4"
        >
          {[
            { icon: <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>, text: "SSL Encrypted" },
            { icon: <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>, text: "100% Confidential" },
            { icon: <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>, text: "Cancel Anytime" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2.5 text-[#5c6e6a]">
              {item.icon}
              <span className="text-[12px] font-semibold tracking-wide">{item.text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
