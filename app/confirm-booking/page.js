"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Link from "next/link";
import { load } from "@cashfreepayments/cashfree-js";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import config from "@/config";
import { saveBookingToken, getBookingToken } from "@/lib/bookingToken";
import { formatPlanPrice } from "@/lib/formatCurrency";
import { useMyPlans } from "@/lib/useMyPlans";
import PlanAlreadyActive from "@/components/PlanAlreadyActive";
import SignInToContinue from "@/components/SignInToContinue";
import PaymentTerms from "@/components/PaymentTerms";
import { restoreCheckout } from "@/lib/resumeCheckout";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

const THERAPY_PLANS = config.stripe.plans.filter((p) => p.name === "Starter Care" || p.name === "Advanced Care");

export default function ConfirmBooking() {
  const router = useRouter();
  const { me } = useMyPlans();
  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [planName, setPlanName] = useState("");
  const [signInNeeded, setSignInNeeded] = useState(null); // { email, message }

  useEffect(() => {
    restoreCheckout();
    const therapistId = sessionStorage.getItem("selectedTherapistId");
    const priceId = sessionStorage.getItem("selectedPriceId");
    // Arriving from a therapist profile (or with Community Care left over) there may be no
    // therapy plan chosen yet: default to a single Starter session.
    const p = THERAPY_PLANS.find((pl) => pl.priceId === priceId) || THERAPY_PLANS[0];
    sessionStorage.setItem("selectedPriceId", p.priceId);
    setPlanName(p.name);

    if (!therapistId) {
      router.push("/therapist-selection");
      return;
    }

    (async () => {
      try {
        const res = await fetch(`/api/therapists/${therapistId}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setTherapist(data);
      } catch {
        setError("Could not load therapist details.");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const plan = config.stripe.plans.find((p) => p.name === planName);
  const isStarter = planName === "Starter Care";
  const initial = (therapist?.firstName?.charAt(0) || "T").toUpperCase();

  const handleProceed = async () => {
    setSubmitting(true);
    setError("");
    setSignInNeeded(null);

    try {
      const therapistId = sessionStorage.getItem("selectedTherapistId");
      // The plan shown on this page (the member may have switched it here).
      const priceId = plan?.priceId;
      if (!priceId) throw new Error("Please choose a plan first.");
      sessionStorage.setItem("selectedPriceId", priceId);

      let answers = {};
      try {
        const raw = sessionStorage.getItem("questionnaireAnswers");
        answers = raw ? JSON.parse(raw) : {};
      } catch { /* ignore */ }

      const { email: answeredEmail, phone: answeredPhone, ...questionnaireAnswers } = answers;
      // Signed-in members always book as themselves (the server enforces this too).
      const email = me?.email || answeredEmail;
      const phone = answeredPhone || me?.phone;
      // Members coming from the dashboard already have the country code in their saved
      // phone (phoneCode is ""), so only add a code when the number doesn't start with "+".
      const phoneCode = sessionStorage.getItem("phoneCode") ?? "+91";
      const rawPhone = String(phone || "").replace(/[^\d+]/g, "");
      const fullPhone = rawPhone.startsWith("+") ? rawPhone : `${phoneCode}${rawPhone}`;

      // Came straight from a therapist profile without the intake form: do that first
      // (the chosen therapist and plan are kept).
      if (!email || !phone) {
        sessionStorage.setItem("resumeConfirmBooking", "1");
        router.push("/questionnaire");
        return;
      }

      const bookingRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          therapistId,
          planName,
          priceId,
          userEmail: email,
          userPhone: fullPhone,
          questionnaireAnswers,
        }),
      });

      if (!bookingRes.ok) {
        const err = await bookingRes.json().catch(() => ({}));
        if (err.code === "SIGN_IN_REQUIRED") {
          setSignInNeeded({ email, message: err.error });
          setSubmitting(false);
          return;
        }
        throw new Error(err.error || "Failed to create booking");
      }

      const { bookingId, bookingToken } = await bookingRes.json();
      sessionStorage.setItem("bookingId", bookingId);
      saveBookingToken(bookingId, bookingToken);

      const checkoutRes = await fetch("/api/cashfree/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceId,
          userInfo: { email, phone: fullPhone },
          questionnaireAnswers,
          bookingId,
          bookingToken: getBookingToken(bookingId),
        }),
      });

      const data = await checkoutRes.json().catch(() => ({}));
      if (!checkoutRes.ok) {
        // Show the server's reason instead of a generic message.
        throw new Error(data.error || "We couldn't start the payment. Please try again.");
      }

      if (data.type === "subscription") {
        const cashfreeEnv =
          process.env.NEXT_PUBLIC_CASHFREE_ENVIRONMENT === "PRODUCTION"
            ? "production"
            : "sandbox";
        const cashfree = await load({ mode: cashfreeEnv });
        // Same window: a window opened after an await is blocked as a pop-up on most phones.
        // Cashfree returns to /api/cashfree/subscription-callback, which redirects to
        // booking-success or payment-failed.
        await cashfree.subscriptionsCheckout({
          subsSessionId: data.subscriptionSessionId,
          redirectTarget: "_self",
        });
      } else if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setError(err.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f6f9f7]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-emerald-200/30 via-teal-100/20 to-transparent blur-3xl" />
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-gradient-to-br from-sky-100/25 via-blue-50/15 to-transparent blur-3xl" />
      </div>

      <Header />

      <div className="relative z-10 mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Link
            href="/therapist-selection"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5c6e6a] transition-colors hover:text-[#1e2d2a]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
            Back to therapists
          </Link>
        </motion.div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
          </div>
        )}

        {!loading && error && !therapist && (
          <div className="flex flex-col items-center justify-center py-24">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {therapist && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/80 shadow-xl backdrop-blur-sm">
              <div className="px-7 py-6 sm:px-8">
                <h1 className={`${display.className} text-xl font-semibold text-[#1e2d2a] sm:text-2xl`}>
                  Confirm your booking
                </h1>
                <p className="mt-1 text-sm text-[#5c6e6a]/70">
                  Review the details below before proceeding to payment.
                </p>
              </div>

              <div className="border-t border-emerald-900/[0.04] px-7 py-6 sm:px-8">
                {/* Therapist summary */}
                <div className="flex items-center gap-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/60 p-4">
                  {therapist.photo ? (
                    <img
                      src={therapist.photo}
                      alt={`${therapist.firstName} ${therapist.lastName}`}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover shadow-md"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-lg font-bold text-emerald-700 shadow-md">
                      {initial}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-[#1e2d2a]">
                      {therapist.firstName} {therapist.lastName}
                    </p>
                    {therapist.yearsOfExperience != null && (
                      <p className="text-xs text-[#5c6e6a]/70">{therapist.yearsOfExperience}y experience</p>
                    )}
                    {therapist.specialties?.length > 0 && (
                      <p className="mt-0.5 text-xs text-emerald-700">
                        {therapist.specialties.slice(0, 3).join(", ")}
                      </p>
                    )}
                  </div>
                </div>

                {me && (
                  <p className="mt-4 flex items-center gap-2 rounded-xl bg-[#f2f5f1] px-3.5 py-2.5 text-[13px] text-[#3d4f4c]">
                    <svg className="h-4 w-4 shrink-0 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                    <span className="min-w-0 truncate">
                      Booking as <span className="font-semibold">{me.email}</span>
                    </span>
                  </p>
                )}
                {me?.unscheduled && !me.blocked?.[planName] && (
                  <p className="mt-3 rounded-xl border border-amber-200/70 bg-amber-50 px-3.5 py-2.5 text-[13px] leading-snug text-amber-900">
                    You still have {me.unscheduled.sessionsLeft === 1 ? "a session" : `${me.unscheduled.sessionsLeft} sessions`} to
                    book from your {me.unscheduled.planName} plan.{" "}
                    <Link href="/dashboard" className="font-semibold underline underline-offset-2">
                      Pick a time on your dashboard
                    </Link>{" "}
                    or continue to buy another.
                  </p>
                )}

                {/* Plan details */}
                {plan && (
                  <div className="mt-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/50">Plan</span>
                      <span className="text-sm font-semibold text-[#1e2d2a]">{plan.name}</span>
                    </div>
                    <div className="h-px bg-emerald-900/[0.04]" />

                    {plan.features?.map((f) => (
                      <div key={f.name} className="flex items-center gap-2.5">
                        <svg className="h-3.5 w-3.5 shrink-0 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                        <span className="text-sm text-[#1e2d2a]/80">{f.name}</span>
                      </div>
                    ))}

                    <div className="h-px bg-emerald-900/[0.04]" />

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#5c6e6a]">Total</span>
                      <div className="text-right">
                        <span className="text-xl font-bold text-[#1e2d2a]">
                          {formatPlanPrice(plan.price, plan.currency ?? "INR")}
                        </span>
                        {plan.isSubscription && (
                          <span className="ml-1 text-xs text-[#5c6e6a]/60">/month</span>
                        )}
                              </div>
                    </div>
                  </div>
                )}

                {signInNeeded && (
                  <div className="mt-4">
                    <SignInToContinue email={signInNeeded.email} message={signInNeeded.message} returnTo="/confirm-booking" />
                  </div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200/60 bg-red-50 px-4 py-3"
                  >
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    <p className="text-[13px] leading-snug text-red-700">{error}</p>
                  </motion.div>
                )}

                {me?.blocked?.[planName] ? (
                  <div className="mt-6 border-t border-emerald-900/[0.04] pt-6">
                    <PlanAlreadyActive
                      reason={me.blocked[planName]}
                      currentPlan={me.currentPlan}
                      onUpgrade={(p) => setPlanName(p.name)}
                    />
                  </div>
                ) : (
                <motion.button
                  onClick={handleProceed}
                  disabled={submitting}
                  whileHover={!submitting ? { scale: 1.015 } : {}}
                  whileTap={!submitting ? { scale: 0.985 } : {}}
                  className={`mt-6 w-full rounded-xl py-4 text-[14px] font-bold tracking-[0.03em] text-white transition-all duration-300 ${
                    submitting
                      ? "cursor-not-allowed bg-[#5c6e6a]/25"
                      : "bg-gradient-to-b from-[#243834] to-[#1a2b28] shadow-[0_4px_14px_-2px_rgba(26,43,40,0.45)] ring-1 ring-white/15 hover:from-[#2d4540] hover:to-[#1f3330] hover:shadow-[0_8px_28px_-4px_rgba(26,43,40,0.45)]"
                  }`}
                >
                  {submitting ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                      Processing...
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      Proceed to Payment
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                    </span>
                  )}
                </motion.button>
                )}
                {!me?.blocked?.[planName] && <PaymentTerms className="mt-4" monthly={planName === "Advanced Care"} />}
              </div>

              {/* Trust strip */}
              <div className="border-t border-emerald-900/[0.04] px-7 py-4 sm:px-8">
                <div className="flex items-center justify-center gap-4">
                  {[
                    { icon: <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>, text: "Secure" },
                    { icon: <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>, text: "Encrypted" },
                    { icon: <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>, text: "Private" },
                  ].map((b) => (
                    <span key={b.text} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5c6e6a]/45">
                      {b.icon}
                      {b.text}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </main>
  );
}
