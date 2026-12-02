"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Link from "next/link";

import { bookingHeaders } from "@/lib/bookingToken";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

const HERO_IMAGE =
  "https://cdn.prod.website-files.com/621d41df6da9f0dcc7cb5eeb/6266d99431ba210c83cb3656_pablo-online-meeting.png";


const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.45 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

function ConfirmedContent() {
  const searchParams = useSearchParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  const bookingId =
    searchParams.get("bookingId") ||
    (typeof window !== "undefined" ? sessionStorage.getItem("bookingId") : null);

  useEffect(() => {
    if (!bookingId) { setLoading(false); return; }
    (async () => {
      try {
        const res = await fetch(`/api/bookings/${bookingId}`, { headers: bookingHeaders(bookingId) });
        if (res.ok) setBooking(await res.json());
      } catch { /* ignore */ } finally { setLoading(false); }
    })();
  }, [bookingId]);

  const therapist = booking?.therapist;
  const isAdvanced = booking?.planType === "advanced";
  // sessionsUsed already includes the session just scheduled.
  const sessionsLeft = (booking?.sessionsTotal || 1) - (booking?.sessionsUsed || 0);
  const confirmed = booking?.paymentStatus === "paid" && booking?.status === "session_booked";
  const initial = (therapist?.firstName?.charAt(0) || "T").toUpperCase();
  const fullName = therapist ? `${therapist.firstName} ${therapist.lastName}` : "";

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f6f9f7]">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
      </div>
    );
  }

  if (!confirmed) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f6f9f7] px-4">
        <div className="w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
          <h1 className={`${display.className} text-2xl text-[#1e2d2a]`}>We couldn&apos;t confirm this booking here</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5c6e6a]">
            Sign in with the email you used to see your sessions and book from your dashboard.
          </p>
          <Link href="/signin?callbackUrl=/dashboard" className="mt-6 inline-flex rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
            Go to your dashboard
          </Link>
        </div>
      </div>
    );
  }

  const starterSteps = [
    { icon: "mail", text: "Your calendar invite has the private video link" },
    { icon: "clock", text: "Join a couple of minutes early from a quiet spot" },
    { icon: "doc", text: "After your session, we'll send tips & next steps" },
  ];
  const advancedSteps = [
    { icon: "calendar", text: `You have ${Math.max(sessionsLeft, 0)} more session${sessionsLeft !== 1 ? "s" : ""} remaining this month` },
    { icon: "clock", text: "Book your next session anytime — no rush" },
    { icon: "chart", text: "Your therapist's notes and next steps appear on your dashboard" },
  ];
  const steps = isAdvanced ? advancedSteps : starterSteps;

  const icons = {
    mail: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    clock: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    doc: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
    calendar: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    chart: <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>,
  };

  return (
    <div className="relative min-h-[100dvh] bg-[#f4f7f5]">
      {/* Hero section with illustration */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1a2b28] via-[#22403a] to-[#1e3530]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.15),transparent_60%)]" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(20,184,166,0.1),transparent_60%)]" aria-hidden />

        <div className="relative mx-auto max-w-5xl px-6 py-8 sm:py-10 md:py-12">
          {/* Illustration — absolutely positioned on the right, doesn't affect height */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute -bottom-10 right-0 hidden md:block lg:right-4"
          >
            <img
              src={HERO_IMAGE}
              alt="Online therapy session"
              className="h-auto w-[380px] drop-shadow-2xl lg:w-[460px] xl:w-[520px]"
            />
          </motion.div>

          {/* Left text */}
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
              className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 ring-[3px] ring-emerald-400/20 md:mx-0"
            >
              <motion.svg
                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                className="h-6 w-6 text-emerald-400"
              >
                <motion.path
                  d="M5 13l4 4L19 7"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                />
              </motion.svg>
            </motion.div>

            <h1 className={`${display.className} text-[1.75rem] font-semibold tracking-tight text-white sm:text-[2rem] lg:text-[2.25rem]`}>
              You&apos;re all set!
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-white/60 md:mx-0">
              {isAdvanced
                ? `Your first session with ${therapist?.firstName || "your therapist"} is confirmed. We can't wait for you to begin.`
                : `Your 40-minute session with ${therapist?.firstName || "your therapist"} is confirmed. We can't wait for you to begin.`}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Card */}
      <div className="relative z-10 mx-auto -mt-6 max-w-[480px] px-4 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="overflow-hidden rounded-[1.5rem] border border-white/70 bg-white shadow-[0_20px_60px_-12px_rgba(20,50,40,0.18)] ring-1 ring-black/[0.03]">
            <div className="px-7 pt-7 pb-8 sm:px-8">

              {/* Therapist card */}
              {therapist && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  className="mb-6"
                >
                  <div className="flex items-center gap-4 rounded-2xl border border-emerald-100/60 bg-gradient-to-r from-emerald-50/50 to-teal-50/30 p-4">
                    {therapist.photo ? (
                      <img src={therapist.photo} alt={fullName} className="h-[3.25rem] w-[3.25rem] shrink-0 rounded-xl object-cover shadow-md ring-2 ring-white" />
                    ) : (
                      <div className="flex h-[3.25rem] w-[3.25rem] shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-200 to-teal-100 text-lg font-bold text-emerald-800 shadow-md ring-2 ring-white">
                        {initial}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-[#1e2d2a]">{fullName}</p>
                      <p className="mt-0.5 text-[12px] text-[#5c6e6a]/55">Your therapist</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      {booking?.planName || "Active"}
                    </span>
                  </div>
                </motion.div>
              )}

              {/* Steps */}
              <motion.div variants={stagger} initial="hidden" animate="show">
                <motion.p variants={fadeUp} className="mb-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1e2d2a]/30">
                  What happens next
                </motion.p>

                <div className="space-y-2.5">
                  {steps.map((step, i) => (
                    <motion.div
                      key={i}
                      variants={fadeUp}
                      className="flex items-start gap-3 rounded-xl border border-[#e8eeea] bg-[#fafcfb] px-4 py-3.5 transition-colors hover:border-emerald-200 hover:bg-emerald-50/40"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100/80 text-emerald-600">
                        {icons[step.icon]}
                      </div>
                      <span className="pt-0.5 text-[13px] leading-snug text-[#1e2d2a]/75">{step.text}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Trust badges */}
                <motion.div
                  variants={fadeUp}
                  className="mt-5 flex items-center justify-center gap-6 rounded-xl border border-[#e8eeea] bg-[#fafcfb] px-4 py-3"
                >
                  {[
                    { icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, label: "Private" },
                    { icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>, label: "Secure" },
                    { icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>, label: "Confidential" },
                  ].map((b) => (
                    <span key={b.label} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700/45">
                      {b.icon} {b.label}
                    </span>
                  ))}
                </motion.div>

                {/* CTA */}
                <motion.div variants={fadeUp} className="mt-6">
                  <Link
                    href="/signin?callbackUrl=/dashboard"
                    className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-[#243834] to-[#1a2b28] px-5 py-3.5 text-[14px] font-bold tracking-[0.02em] text-white shadow-[0_4px_16px_-3px_rgba(26,43,40,0.45)] ring-1 ring-white/10 transition-all hover:from-[#2d4540] hover:to-[#1f3330] hover:shadow-[0_8px_28px_-4px_rgba(26,43,40,0.45)]"
                  >
                    <span className="absolute inset-0 translate-x-[-110%] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent transition-transform duration-[600ms] ease-out group-hover:translate-x-[110%]" />
                    <span className="relative">Go to your dashboard</span>
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          </div>

        </motion.div>
      </div>
    </div>
  );
}

export default function BookingConfirmed() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#f4f7f5]">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-200 border-t-emerald-600" />
        </div>
      }
    >
      <ConfirmedContent />
    </Suspense>
  );
}
