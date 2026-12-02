"use client";

import { Suspense, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import config from "@/config";

const sectionFade = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

function FloatingOrb({ className }) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      aria-hidden
    />
  );
}

function StatusShell({ children }) {
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 py-8">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(165deg,#f7faf8_0%,#f0f5f3_40%,#eef4f8_100%)]"
        aria-hidden
      />
      <FloatingOrb className="-right-24 top-0 h-[26rem] w-[26rem] bg-emerald-200/40" />
      <FloatingOrb className="-left-16 top-1/3 h-72 w-72 bg-sky-200/30" />
      <FloatingOrb className="bottom-10 left-1/2 h-64 w-64 bg-teal-100/50" />
      {children}
    </div>
  );
}

function SummaryRow({ label, value, mono = false, badge = false }) {
  return (
    <div className="flex items-center justify-between py-[6px]">
      <span className="text-[12px] text-[#3d4f4c]/70">{label}</span>
      {badge ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-700 ring-1 ring-emerald-200/50">
          <span
            className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"
            aria-hidden
          />
          {value}
        </span>
      ) : (
        <span
          className={`max-w-[190px] truncate text-[12px] font-medium text-[#1e2d2a] ${mono ? "font-mono text-[11px] text-[#3d4f4c]/55" : ""}`}
        >
          {value}
        </span>
      )}
    </div>
  );
}

function ConfettiBurst() {
  const fire = useCallback(() => {
    const defaults = { startVelocity: 30, spread: 360, ticks: 80, zIndex: 100 };
    const colors = ["#059669", "#10b981", "#34d399", "#6ee7b7", "#a7f3d0", "#fbbf24", "#f9a8d4"];

    confetti({ ...defaults, particleCount: 50, origin: { x: 0.3, y: 0.6 }, colors });
    confetti({ ...defaults, particleCount: 50, origin: { x: 0.7, y: 0.6 }, colors });

    setTimeout(() => {
      confetti({ ...defaults, particleCount: 35, origin: { x: 0.5, y: 0.4 }, colors, startVelocity: 45 });
    }, 250);

    setTimeout(() => {
      confetti({ ...defaults, particleCount: 25, origin: { x: 0.2, y: 0.5 }, colors });
      confetti({ ...defaults, particleCount: 25, origin: { x: 0.8, y: 0.5 }, colors });
    }, 500);
  }, []);

  useEffect(() => {
    const t = setTimeout(fire, 400);
    return () => clearTimeout(t);
  }, [fire]);

  return null;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const email = searchParams.get("email");

  if (status === "error") {
    return (
      <StatusShell>
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 w-full max-w-sm"
        >
          <div className="rounded-3xl border border-amber-200/60 bg-white/85 p-7 text-center shadow-[0_25px_60px_-15px_rgba(30,60,50,0.15)] ring-1 ring-white/70 backdrop-blur-xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl shadow-sm ring-1 ring-amber-200/50">
              &#x26A0;&#xFE0F;
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-[#1e2d2a]">
              Something went wrong
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[#3d4f4c]/85">
              We couldn&apos;t verify your subscription. Reach out to{" "}
              <a
                href={`mailto:${config.resend.supportEmail}`}
                className="font-medium text-emerald-700 underline decoration-emerald-700/25 underline-offset-2"
              >
                {config.resend.supportEmail}
              </a>
            </p>
            <Link
              href="/"
              className="btn btn-primary mt-5 h-auto min-h-10 rounded-full border-0 px-6 py-2 text-sm shadow-md shadow-primary/15"
            >
              Back to {config.appName}
            </Link>
          </div>
        </motion.div>
      </StatusShell>
    );
  }

  if (status === "pending") {
    return (
      <StatusShell>
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 w-full max-w-sm"
        >
          <div className="rounded-3xl border border-sky-200/50 bg-white/85 p-7 text-center shadow-[0_25px_60px_-15px_rgba(30,60,50,0.15)] ring-1 ring-white/70 backdrop-blur-xl">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 text-2xl shadow-sm ring-1 ring-sky-200/50"
            >
              &#x23F3;
            </motion.div>
            <h1 className="text-lg font-semibold tracking-tight text-[#1e2d2a]">
              Authorization pending
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[#3d4f4c]/85">
              Your bank is processing the subscription. You&apos;ll get a
              confirmation email once it&apos;s active.
            </p>
            <Link
              href="/"
              className="btn btn-primary mt-5 h-auto min-h-10 rounded-full border-0 px-6 py-2 text-sm shadow-md shadow-primary/15"
            >
              Back to {config.appName}
            </Link>
          </div>
        </motion.div>
      </StatusShell>
    );
  }

  const planName = searchParams.get("plan") || "Community Care";
  const amount = searchParams.get("amount");
  const subId = searchParams.get("sub_id");

  const communityPlan = config.stripe.plans.find(
    (p) => p.name === "Community Care"
  );
  const displayAmount =
    amount || (communityPlan ? String(communityPlan.price) : null);

  const today = new Date();
  const dateStr = today.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const steps = planName === "Advanced Care"
    ? [
        "Check your email for your payment confirmation",
        "Sign in with the same email to open your dashboard",
        "Book your first session from there",
      ]
    : [
        "Check your email for your community invite",
        "Sign in with the same email to find it on your dashboard anytime",
        "Introduce yourself when you\u2019re ready",
      ];

  return (
    <StatusShell>
      <ConfettiBurst />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[420px]"
      >
        <div className="rounded-3xl border border-emerald-100 bg-white/85 shadow-[0_25px_60px_-15px_rgba(30,60,50,0.2)] ring-1 ring-white/70 backdrop-blur-xl">
          {/* Header */}
          <div className="px-7 pb-1 pt-7 text-center sm:px-8 sm:pt-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.15 }}
              className="mx-auto mb-4 flex h-[3.75rem] w-[3.75rem] items-center justify-center rounded-full bg-emerald-100 shadow-lg shadow-emerald-900/10 ring-[3px] ring-emerald-200/40"
            >
              <motion.svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-7 w-7 text-emerald-700"
              >
                <motion.path
                  d="M5 13l4 4L19 7"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, delay: 0.4 }}
                />
              </motion.svg>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <h1 className="text-[1.125rem] font-semibold tracking-tight text-[#1e2d2a]">
                Payment confirmed
              </h1>
              <p className="mt-1 text-[12px] text-[#3d4f4c]/65">
                Welcome to {config.appName} — you&apos;re in!
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.55, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4"
            >
              <div className="relative mx-auto flex h-[120px] w-[120px] items-center justify-center sm:h-[140px] sm:w-[140px]" aria-hidden>
                <span className="absolute inset-0 rounded-full bg-emerald-100/70" />
                <span className="absolute inset-4 rounded-full bg-emerald-50 ring-1 ring-emerald-200/60" />
                <span className="relative text-5xl sm:text-6xl">🌿</span>
              </div>
            </motion.div>
          </div>

          {/* Body */}
          <motion.div
            initial="hidden"
            animate="show"
            transition={{ staggerChildren: 0.1, delayChildren: 0.6 }}
            className="px-7 pb-7 pt-2 sm:px-8 sm:pb-8"
          >
            {/* Order summary */}
            <motion.div variants={sectionFade} transition={{ duration: 0.35 }}>
              <div className="mb-2 mt-3 h-px bg-emerald-900/[0.06]" />
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-900/40">
                Order summary
              </p>
              <SummaryRow label="Plan" value={planName} />
              {displayAmount && (
                <SummaryRow label="Amount" value={`\u20B9${displayAmount}/mo`} />
              )}
              <SummaryRow label="Billing" value="Monthly" />
              <SummaryRow label="Date" value={dateStr} />
            </motion.div>

            {/* Payment info */}
            <motion.div variants={sectionFade} transition={{ duration: 0.35 }}>
              <div className="mb-2 mt-3 h-px bg-emerald-900/[0.06]" />
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-900/40">
                Payment
              </p>
              <SummaryRow label="Status" value="Active" badge />
              {email && <SummaryRow label="Receipt to" value={email} />}
              {subId && <SummaryRow label="Ref" value={subId} mono />}
              <SummaryRow label="Via" value="Cashfree" />
            </motion.div>

            {/* Next steps */}
            <motion.div variants={sectionFade} transition={{ duration: 0.35 }}>
              <div className="mb-2 mt-3 h-px bg-emerald-900/[0.06]" />
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-900/40">
                Next steps
              </p>
              <ol className="space-y-2">
                {steps.map((text, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="flex h-[1.2rem] w-[1.2rem] shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="pt-px text-[12px] leading-snug text-[#1e2d2a]/80">
                      {text}
                    </span>
                  </li>
                ))}
              </ol>
            </motion.div>

            {/* CTAs */}
            <motion.div
              variants={sectionFade}
              transition={{ duration: 0.35 }}
              className="mt-5 flex items-center gap-2.5"
            >
              {/* The Discord invite is only emailed to payers and shown on the signed-in
                  dashboard; this page is public, so it never shows the link. */}
              <Link
                href="/signin?callbackUrl=/dashboard"
                className="btn btn-primary h-auto min-h-10 flex-1 rounded-full border-0 px-5 py-2 text-[13px] shadow-lg shadow-primary/20 transition hover:shadow-xl hover:shadow-primary/25"
              >
                Open your dashboard
              </Link>
              <Link
                href="/"
                className="btn btn-ghost h-auto min-h-10 flex-1 rounded-full px-5 py-2 text-[13px] text-[#3d4f4c] ring-1 ring-emerald-900/[0.08] hover:bg-emerald-50"
              >
                Go Home
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Support footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-4 text-center text-[11px] text-[#5c6e6a]/55"
        >
          Questions?{" "}
          <a
            href={`mailto:${config.resend.supportEmail}`}
            className="text-emerald-700/80 underline decoration-emerald-700/15 underline-offset-2"
          >
            {config.resend.supportEmail}
          </a>
        </motion.p>
      </motion.div>
    </StatusShell>
  );
}

export default function SubscriptionSuccess() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-200 border-t-emerald-600" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
