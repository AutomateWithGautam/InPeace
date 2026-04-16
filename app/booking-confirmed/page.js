"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Link from "next/link";
import config from "@/config";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

function FloatingOrb({ className }) {
  return <div className={`pointer-events-none absolute rounded-full blur-3xl ${className}`} aria-hidden />;
}

function ConfirmedContent() {
  const searchParams = useSearchParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  const bookingId = searchParams.get("bookingId") || (typeof window !== "undefined" ? sessionStorage.getItem("bookingId") : null);

  useEffect(() => {
    if (!bookingId) {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch(`/api/bookings/${bookingId}`);
        if (res.ok) {
          const data = await res.json();
          setBooking(data);
        }
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    })();
  }, [bookingId]);

  const therapist = booking?.therapist;
  const isAdvanced = booking?.planType === "advanced";
  const sessionsLeft = (booking?.sessionsTotal || 1) - (booking?.sessionsUsed || 0) - 1;
  const initial = (therapist?.firstName?.charAt(0) || "T").toUpperCase();

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f6f9f7]">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
      </div>
    );
  }

  const starterSteps = [
    "You'll receive a session reminder email",
    "Join on time via the link in your confirmation",
    "After your session, we'll send a follow-up with tips",
  ];

  const advancedSteps = [
    `You have ${sessionsLeft > 0 ? sessionsLeft : 0} more session${sessionsLeft !== 1 ? "s" : ""} this month`,
    "Book your next session anytime from your dashboard",
    "Monthly progress reports will be shared with you",
  ];

  const steps = isAdvanced ? advancedSteps : starterSteps;

  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 py-8">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(165deg,#f7faf8_0%,#f0f5f3_40%,#eef4f8_100%)]" aria-hidden />
      <FloatingOrb className="-right-24 top-0 h-[26rem] w-[26rem] bg-emerald-200/40" />
      <FloatingOrb className="-left-16 top-1/3 h-72 w-72 bg-sky-200/30" />
      <FloatingOrb className="bottom-10 left-1/2 h-64 w-64 bg-teal-100/50" />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[440px]"
      >
        <div className="rounded-3xl border border-emerald-100 bg-white/85 shadow-[0_25px_60px_-15px_rgba(30,60,50,0.2)] ring-1 ring-white/70 backdrop-blur-xl">
          {/* Header */}
          <div className="px-7 pt-8 pb-2 text-center sm:px-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.15 }}
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 shadow-lg shadow-emerald-900/10 ring-[3px] ring-emerald-200/40"
            >
              <svg className="h-8 w-8 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /><polyline points="9 16 11 18 15 14" /></svg>
            </motion.div>

            <h1 className={`${display.className} text-xl font-semibold tracking-tight text-[#1e2d2a]`}>
              Session booked!
            </h1>
            <p className="mt-1.5 text-[13px] text-[#3d4f4c]/65 leading-relaxed">
              {isAdvanced
                ? `Your first session with ${therapist?.firstName || "your therapist"} is confirmed.`
                : `Your 40-min session with ${therapist?.firstName || "your therapist"} is confirmed.`}
            </p>
          </div>

          {/* Therapist card */}
          {therapist && (
            <div className="mx-7 mt-4 flex items-center gap-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/60 p-4 sm:mx-8">
              {therapist.photo ? (
                <img src={therapist.photo} alt={`${therapist.firstName} ${therapist.lastName}`} className="h-12 w-12 shrink-0 rounded-xl object-cover shadow-md" />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-lg font-bold text-emerald-700 shadow-md">
                  {initial}
                </div>
              )}
              <div>
                <p className="font-semibold text-sm text-[#1e2d2a]">{therapist.firstName} {therapist.lastName}</p>
                <p className="text-xs text-[#5c6e6a]/60">{booking?.planName}</p>
              </div>
            </div>
          )}

          {/* Next steps */}
          <div className="px-7 pb-7 pt-5 sm:px-8 sm:pb-8">
            <div className="mb-3 h-px bg-emerald-900/[0.06]" />
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-900/40">
              What happens next
            </p>
            <ol className="space-y-2.5">
              {steps.map((text, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="flex h-[1.3rem] w-[1.3rem] shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-bold text-white mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-[13px] leading-snug text-[#1e2d2a]/80">{text}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/dashboard"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#243834] to-[#1a2b28] px-5 py-3 text-[13px] font-semibold text-white shadow-lg shadow-emerald-900/20 ring-1 ring-white/15 transition-all hover:shadow-xl"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-[13px] font-semibold text-[#3d4f4c] ring-1 ring-emerald-900/[0.08] transition-all hover:bg-emerald-50"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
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
    </div>
  );
}

export default function BookingConfirmed() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-200 border-t-emerald-600" />
        </div>
      }
    >
      <ConfirmedContent />
    </Suspense>
  );
}
