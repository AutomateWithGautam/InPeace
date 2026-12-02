"use client";

import { Suspense, useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Script from "next/script";
import Link from "next/link";
import confetti from "canvas-confetti";
import config from "@/config";
import { bookingHeaders } from "@/lib/bookingToken";
import { formatPlanPrice } from "@/lib/formatCurrency";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

function FloatingOrb({ className }) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      aria-hidden
    />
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
  }, []);

  useEffect(() => {
    const t = setTimeout(fire, 400);
    return () => clearTimeout(t);
  }, [fire]);

  return null;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calendlyLoaded, setCalendlyLoaded] = useState(false);
  const [sessionBooked, setSessionBooked] = useState(false);
  const calendlyRef = useRef(null);

  const bookingId = searchParams.get("bookingId") || (typeof window !== "undefined" ? sessionStorage.getItem("bookingId") : null);
  const orderId = searchParams.get("order_id");

  useEffect(() => {
    if (!bookingId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let attempts = 0;

    // Checks the payment with Cashfree (via verify-order), then loads the booking.
    // Repeats while the payment is still settling, so a slow UPI/bank confirmation
    // turns into the booking screen without a reload.
    const check = async () => {
      attempts += 1;
      try {
        if (orderId) {
          const verifyRes = await fetch(`/api/cashfree/verify-order?order_id=${encodeURIComponent(orderId)}`);
          if (verifyRes.ok) {
            const verifyData = await verifyRes.json();
            if (!verifyData.paid && verifyData.status !== "ACTIVE" && verifyData.status !== "PENDING") {
              router.replace(`/payment-failed?order_id=${encodeURIComponent(orderId)}&bookingId=${bookingId}&plan=${encodeURIComponent(verifyData.planName || "")}`);
              return;
            }
          }
        }

        const res = await fetch(`/api/bookings/${bookingId}`, { headers: bookingHeaders(bookingId) });
        if (res.ok) {
          const data = await res.json();
          if (cancelled) return;
          setBooking(data);
          if (data.paymentStatus === "pending" && attempts < 20) {
            setTimeout(check, 4000);
          }
        }
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    check();
    return () => {
      cancelled = true;
    };
  }, [bookingId, orderId, router]);

  useEffect(() => {
    function handleCalendlyMessage(e) {
      if (e.data?.event === "calendly.event_scheduled") {
        setSessionBooked(true);

        if (bookingId) {
          fetch(`/api/bookings/${bookingId}`, {
            method: "PATCH",
            headers: bookingHeaders(bookingId, { "Content-Type": "application/json" }),
            body: JSON.stringify({
              status: "session_booked",
              calendlyEventUrl: e.data?.payload?.event?.uri || "",
            }),
          }).catch(() => {});
        }
      }
    }

    window.addEventListener("message", handleCalendlyMessage);
    return () => window.removeEventListener("message", handleCalendlyMessage);
  }, [bookingId]);

  const therapist = booking?.therapist;
  const isAdvanced = booking?.planType === "advanced";
  const isPaid = booking?.paymentStatus === "paid" && booking?.status !== "cancelled";
  const isFailed = booking?.paymentStatus === "failed";
  const sessionsLeft = isPaid ? Math.max((booking.sessionsTotal || 0) - (booking.sessionsUsed || 0), 0) : 0;
  const showCalendly = isPaid && sessionsLeft > 0 && therapist?.calendly && !sessionBooked;

  // The embed div mounts after the payment check, which can be after widget.js has
  // already scanned the page, so initialise it explicitly once both are ready.
  useEffect(() => {
    const el = calendlyRef.current;
    if (!showCalendly || !calendlyLoaded || !el || el.childElementCount > 0) return;
    window.Calendly?.initInlineWidget({ url: therapist.calendly, parentElement: el });
  }, [showCalendly, calendlyLoaded, therapist?.calendly]);
  const initial = (therapist?.firstName?.charAt(0) || "T").toUpperCase();
  const fullName = therapist ? `${therapist.firstName} ${therapist.lastName}` : "";

  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f6f9f7]">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-start overflow-hidden px-4 py-8">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(165deg,#f7faf8_0%,#f0f5f3_40%,#eef4f8_100%)]" aria-hidden />
      <FloatingOrb className="-right-24 top-0 h-[26rem] w-[26rem] bg-emerald-200/40" />
      <FloatingOrb className="-left-16 top-1/3 h-72 w-72 bg-sky-200/30" />

      {isPaid && <ConfettiBurst />}

      <Script
        src="https://assets.calendly.com/assets/external/widget.js"
        strategy="lazyOnload"
        onLoad={() => setCalendlyLoaded(true)}
      />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl mt-8"
      >
        {/* Payment status card */}
        {booking && (
        <div className="rounded-3xl border border-emerald-100 bg-white/85 shadow-[0_25px_60px_-15px_rgba(30,60,50,0.2)] ring-1 ring-white/70 backdrop-blur-xl">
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

            <h1 className={`${display.className} text-[1.25rem] font-semibold tracking-tight text-[#1e2d2a]`}>
              {isPaid ? "Payment confirmed" : isFailed ? "Payment didn\u2019t go through" : "Confirming your payment\u2026"}
            </h1>
            <p className="mt-1 text-[13px] text-[#3d4f4c]/65">
              {isPaid
                ? sessionsLeft > 0
                  ? `Your ${booking?.planName || "care"} plan is active. Now book your session!`
                  : `Your ${booking?.planName || "care"} session is booked.`
                : isFailed
                  ? "No session was booked. You can try again from the pricing page."
                  : "This usually takes a few seconds. UPI and bank approvals can take a minute. Keep this page open."}
            </p>
          </div>

          <div className="px-7 pb-7 pt-4 sm:px-8 sm:pb-8">
            {/* Booking summary */}
            {therapist && (
              <div className="mb-5 flex items-center gap-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/60 p-4">
                {therapist.photo ? (
                  <img src={therapist.photo} alt={fullName} className="h-12 w-12 shrink-0 rounded-xl object-cover shadow-md" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-lg font-bold text-emerald-700 shadow-md">
                    {initial}
                  </div>
                )}
                <div>
                  <p className="font-semibold text-[#1e2d2a] text-sm">{fullName}</p>
                  <p className="text-xs text-[#5c6e6a]/60">Your therapist</p>
                </div>
              </div>
            )}

            <div className="mb-2 h-px bg-emerald-900/[0.06]" />
            <div className="space-y-1.5 text-[12px]">
              <div className="flex justify-between py-[3px]">
                <span className="text-[#3d4f4c]/70">Plan</span>
                <span className="font-medium text-[#1e2d2a]">{booking?.planName || "Care Plan"}</span>
              </div>
              {booking?.amount && (
                <div className="flex justify-between py-[3px]">
                  <span className="text-[#3d4f4c]/70">Amount</span>
                  <span className="font-medium text-[#1e2d2a]">
                    {formatPlanPrice(booking.amount, booking.currency || "INR")}
                    {isAdvanced && <span className="text-[#5c6e6a]/50">/mo</span>}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-[3px]">
                <span className="text-[#3d4f4c]/70">Sessions</span>
                <span className="font-medium text-[#1e2d2a]">{booking?.sessionsTotal || 1}</span>
              </div>
              <div className="flex justify-between py-[3px]">
                <span className="text-[#3d4f4c]/70">Date</span>
                <span className="font-medium text-[#1e2d2a]">{today}</span>
              </div>
              <div className="flex justify-between py-[3px]">
                <span className="text-[#3d4f4c]/70">Status</span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${isPaid ? "bg-emerald-50 text-emerald-700 ring-emerald-200/50" : "bg-amber-50 text-amber-800 ring-amber-200/60"}`}>
                  <span className={`inline-block h-1.5 w-1.5 animate-pulse rounded-full ${isPaid ? "bg-emerald-500" : "bg-amber-500"}`} />
                  {isPaid ? "Active" : isFailed ? "Not paid" : "Pending"}
                </span>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Calendly embed */}
        {showCalendly && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="mt-6 overflow-hidden rounded-3xl border border-emerald-100 bg-white/85 shadow-lg ring-1 ring-white/70 backdrop-blur-xl"
          >
            <div className="px-7 py-5 sm:px-8 border-b border-emerald-900/[0.04]">
              <h2 className={`${display.className} text-lg font-semibold text-[#1e2d2a]`}>
                {isAdvanced ? "Book your first session" : "Book your session"}
              </h2>
              <p className="mt-1 text-xs text-[#5c6e6a]/70">
                Select a time that works for you from {therapist.firstName}&apos;s calendar.
              </p>
            </div>
            <div
              ref={calendlyRef}
              className="calendly-inline-widget"
              data-url={therapist.calendly}
              style={{ minWidth: 320, height: 700 }}
            />
          </motion.div>
        )}

        {/* After booking */}
        {sessionBooked && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 overflow-hidden rounded-3xl border border-emerald-100 bg-white/85 p-7 shadow-lg ring-1 ring-white/70 backdrop-blur-xl text-center sm:p-8"
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            </div>
            <h2 className={`${display.className} text-lg font-semibold text-[#1e2d2a]`}>
              Session booked!
            </h2>
            <p className="mt-2 text-sm text-[#5c6e6a]/70">
              {isAdvanced
                ? `Your first session with ${therapist?.firstName || "your therapist"} is confirmed. You have ${Math.max(sessionsLeft - 1, 0)} more session${sessionsLeft - 1 === 1 ? "" : "s"} this month.`
                : `Your session with ${therapist?.firstName || "your therapist"} is confirmed. You'll receive a reminder before your session.`}
            </p>
            <button
              onClick={() => router.push(`/booking-confirmed?bookingId=${bookingId}`)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#243834] to-[#1a2b28] px-6 py-3 text-sm font-semibold text-white shadow-md ring-1 ring-white/15 transition-all hover:shadow-lg"
            >
              View booking details
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
            </button>
          </motion.div>
        )}

        {/* No calendly fallback */}
        {isPaid && sessionsLeft > 0 && therapist && !therapist.calendly && !sessionBooked && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-6 rounded-3xl border border-amber-200/50 bg-amber-50/50 p-7 text-center sm:p-8"
          >
            <p className="text-sm text-amber-900">
              Your therapist hasn&apos;t set up online booking yet. We&apos;ll reach out to schedule your session within 24 hours.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1a2b28] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Go Home
            </Link>
          </motion.div>
        )}

        {/* Already used */}
        {isPaid && sessionsLeft === 0 && !sessionBooked && (
          <div className="mt-6 rounded-3xl border border-emerald-100 bg-white/85 p-7 text-center sm:p-8">
            <p className="text-sm text-[#3d4f4c]">
              {isAdvanced
                ? "You've booked all your sessions for this month. New sessions unlock when your plan renews."
                : "Your session is already booked. Check your email for the invite."}
            </p>
            <Link href="/signin?callbackUrl=/dashboard" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1a2b28] px-5 py-2.5 text-sm font-semibold text-white">
              Go to your dashboard
            </Link>
          </div>
        )}

        {isFailed && (
          <div className="mt-6 text-center">
            <Link href="/#pricing" className="inline-flex items-center gap-2 rounded-xl bg-[#1a2b28] px-5 py-2.5 text-sm font-semibold text-white">
              See plans
            </Link>
          </div>
        )}

        {/* Opened on a different device/browser (e.g. after a UPI app hand-off) */}
        {!booking && !loading && (
          <div className="mt-6 rounded-3xl border border-emerald-100 bg-white/85 p-7 text-center sm:p-8">
            <p className="text-sm text-[#3d4f4c]">
              We couldn&apos;t open this booking in this browser. If you&apos;ve paid, sign in with the email you used to book your session from your dashboard.
            </p>
            <Link
              href="/signin?callbackUrl=/dashboard"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1a2b28] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Sign in to continue
            </Link>
          </div>
        )}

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
    </div>
  );
}

export default function BookingSuccess() {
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
