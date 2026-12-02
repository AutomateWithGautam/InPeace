"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Link from "next/link";
import config from "@/config";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.4 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function FailedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);

  const bookingId = searchParams.get("bookingId");
  const orderId = searchParams.get("order_id");
  const reason = searchParams.get("reason");
  const planName = searchParams.get("plan") || "your plan";

  const isCommunity = planName === "Community Care";
  const hasBooking = !!bookingId;

  const handleRetry = async () => {
    setRetrying(true);

    if (hasBooking) {
      router.push(`/confirm-booking`);
    } else if (isCommunity) {
      router.push("/#pricing");
    } else {
      router.push("/#pricing");
    }
  };

  const failureReasons = {
    declined: "Your card was declined by the bank.",
    insufficient_funds: "Insufficient funds in your account.",
    timeout: "The payment session timed out.",
    cancelled: "You cancelled the payment.",
    default: "Something went wrong during payment.",
  };

  const displayReason = failureReasons[reason] || failureReasons.default;

  const tips = [
    { icon: "card", text: "Double-check your card details or try a different payment method" },
    { icon: "bank", text: "Ensure your bank hasn't blocked online transactions" },
    { icon: "retry", text: "Wait a moment and try again — sometimes it's a temporary issue" },
  ];

  const icons = {
    card: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
    bank: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/></svg>,
    retry: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
  };

  return (
    <div className="relative min-h-[100dvh] bg-[#faf7f7]">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#3b1c1c] via-[#4a2424] to-[#3d1f1f]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(239,68,68,0.12),transparent_60%)]" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(251,146,60,0.08),transparent_60%)]" aria-hidden />

        <div className="relative mx-auto max-w-5xl px-6 py-8 sm:py-10 md:py-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-md text-center md:text-left"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.15 }}
              className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20 ring-[3px] ring-red-400/20 md:mx-0"
            >
              <motion.svg
                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                className="h-6 w-6 text-red-400"
              >
                <motion.line
                  x1="18" y1="6" x2="6" y2="18"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.45 }}
                />
                <motion.line
                  x1="6" y1="6" x2="18" y2="18"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.6 }}
                />
              </motion.svg>
            </motion.div>

            <h1 className={`${display.className} text-[1.75rem] font-semibold tracking-tight text-white sm:text-[2rem] lg:text-[2.25rem]`}>
              Payment didn&apos;t go through
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-white/55 md:mx-0">
              {displayReason} If money was deducted, it&apos;s usually returned to your account automatically by your bank. Write to us if it isn&apos;t, or if you think the payment did go through. You can try again anytime.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Card */}
      <div className="relative z-10 mx-auto -mt-4 max-w-[480px] px-4 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="overflow-hidden rounded-[1.5rem] border border-white/70 bg-white shadow-[0_20px_60px_-12px_rgba(50,20,20,0.15)] ring-1 ring-black/[0.03]">
            <div className="px-7 pt-7 pb-8 sm:px-8">

              {/* Order info */}
              {(orderId || planName) && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.4 }}
                  className="mb-6"
                >
                  <div className="rounded-2xl border border-red-100/60 bg-red-50/30 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[15px] font-semibold text-[#1e2d2a]">{planName}</p>
                        {orderId && <p className="mt-0.5 text-[11px] text-[#5c6e6a]/45 font-mono">#{orderId}</p>}
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-red-700">
                        Failed
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tips */}
              <motion.div variants={stagger} initial="hidden" animate="show">
                <motion.p variants={fadeUp} className="mb-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1e2d2a]/30">
                  What you can do
                </motion.p>

                <div className="space-y-2.5">
                  {tips.map((tip, i) => (
                    <motion.div
                      key={i}
                      variants={fadeUp}
                      className="flex items-start gap-3 rounded-xl border border-[#eae8e8] bg-[#fcfafa] px-4 py-3.5 transition-colors hover:border-red-200/60 hover:bg-red-50/30"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-100/60 text-red-500">
                        {icons[tip.icon]}
                      </div>
                      <span className="pt-0.5 text-[13px] leading-snug text-[#1e2d2a]/75">{tip.text}</span>
                    </motion.div>
                  ))}
                </div>

                {/* CTAs */}
                <motion.div variants={fadeUp} className="mt-6 space-y-3">
                  <button
                    onClick={handleRetry}
                    disabled={retrying}
                    className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-[#243834] to-[#1a2b28] px-5 py-3.5 text-[14px] font-bold tracking-[0.02em] text-white shadow-[0_4px_16px_-3px_rgba(26,43,40,0.45)] ring-1 ring-white/10 transition-all hover:from-[#2d4540] hover:to-[#1f3330] hover:shadow-[0_8px_28px_-4px_rgba(26,43,40,0.45)] disabled:opacity-60"
                  >
                    <span className="absolute inset-0 translate-x-[-110%] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent transition-transform duration-[600ms] ease-out group-hover:translate-x-[110%]" />
                    {retrying ? (
                      <span className="relative inline-flex items-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                        Redirecting...
                      </span>
                    ) : (
                      <span className="relative inline-flex items-center gap-2">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                        Try Again
                      </span>
                    )}
                  </button>

                  <Link
                    href="/"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e0e4e2] bg-white px-5 py-3 text-[13px] font-semibold text-[#1e2d2a]/70 transition-all hover:border-[#d0d4d2] hover:bg-[#fafcfb] hover:text-[#1e2d2a]"
                  >
                    Back to {config.appName}
                  </Link>
                </motion.div>

                {/* Support */}
                <motion.p variants={fadeUp} className="mt-5 text-center text-[12px] text-[#5c6e6a]/50">
                  Still having trouble?{" "}
                  <a
                    href={`mailto:${config.resend.supportEmail}`}
                    className="text-emerald-700/70 underline decoration-emerald-700/15 underline-offset-2 transition-colors hover:text-emerald-700"
                  >
                    Contact support
                  </a>
                </motion.p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function PaymentFailed() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#faf7f7]">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-red-200 border-t-red-600" />
        </div>
      }
    >
      <FailedContent />
    </Suspense>
  );
}
