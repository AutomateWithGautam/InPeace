"use client";

import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { load } from "@cashfreepayments/cashfree-js";
import { motion, AnimatePresence } from "framer-motion";
import { Fraunces } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import config from "@/config";
import { formatPlanPrice } from "@/lib/formatCurrency";
import { PHONE_COUNTRY_CODES, validatePhone, phoneDigitHint } from "@/lib/therapistSignupConstants";
import { useMyPlans } from "@/lib/useMyPlans";
import PlanAlreadyActive from "@/components/PlanAlreadyActive";
import SignInToContinue from "@/components/SignInToContinue";
import PaymentTerms from "@/components/PaymentTerms";
import { restoreCheckout } from "@/lib/resumeCheckout";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const COUNTRY_CODES = PHONE_COUNTRY_CODES;

const COUNTRIES = [
  "India","Canada","United Kingdom","Australia","United States","China","Japan",
  "Korea","Thailand","Vietnam","Malaysia","Indonesia","Sri Lanka","Singapore",
  "Hong Kong","Taiwan","Philippines","Other",
];

// Reliefy is for adults (see the privacy policy); "Under 18" stops the flow with help options.
const UNDER_18 = "Under 18";
const AGE_GROUPS = [UNDER_18, "18–24", "25–34", "35–44", "45–54", "55–64", "65+"];

const LANGUAGES = [
  "English",
  "Hindi",
  "Punjabi",
  "Urdu",
  "Spanish",
  "French",
  "Arabic",
  "Mandarin",
  "Other",
];

const buildQuestions = () => {
  const countryQ = {
    id: "country",
    question: "Which country are you in?",
    type: "select",
    options: COUNTRIES,
  };
  const ageQ = {
    id: "age",
    question: "What is your age group?",
    type: "select",
    options: AGE_GROUPS,
  };
  const contactQuestions = [
    { id: "email", question: "What's your email address?", type: "email" },
    { id: "phone", question: "What's your phone number?", type: "tel" },
  ];

  return {
    "Community Care": [
      countryQ,
      ageQ,
      {
        id: "joiningReason",
        question: "What best describes why you're joining?",
        type: "radio",
        options: [
          "Stress / burnout",
          "Anxiety",
          "Relationships",
          "Feeling low",
          "Just need a safe space",
        ],
      },
      {
        id: "currentFeeling",
        question: "How are you feeling right now?",
        type: "radio",
        options: ["Okay", "Overwhelmed", "Anxious", "Exhausted"],
      },
      {
        id: "openToTherapist",
        question: "Are you open to talking to a coach or therapist later?",
        type: "radio",
        options: ["Yes", "Maybe", "Not right now"],
        optional: true,
      },
      ...contactQuestions,
    ],

    "Starter Care": [
      countryQ,
      ageQ,
      {
        id: "primaryConcern",
        question: "What is your primary concern? (pick up to 2)",
        type: "checkbox",
        options: [
          "Stress / burnout",
          "Anxiety",
          "Relationships",
          "Low mood",
          "Career issues",
        ],
        maxSelect: 2,
      },
      {
        id: "therapyExperience",
        question: "Have you been in therapy before?",
        type: "radio",
        options: ["Yes", "No"],
      },
      {
        id: "sessionGoal",
        question: "What do you hope to get from this session?",
        type: "textarea",
      },
      {
        id: "language",
        question: "Which language do you prefer?",
        type: "select",
        options: LANGUAGES,
        note: "English is our primary language. Others depend on therapist availability.",
      },
      {
        id: "therapistPreference",
        question: "Any therapist gender preference?",
        type: "radio",
        options: ["No Preference", "Male", "Female", "Non-binary"],
        optional: true,
      },
      ...contactQuestions,
    ],

    "Advanced Care": [
      countryQ,
      ageQ,
      {
        id: "gender",
        question: "What is your gender?",
        type: "radio",
        options: ["Male", "Female", "Non-binary", "Prefer not to say"],
        optional: true,
      },
      {
        id: "therapyNeeds",
        question: "What are your primary therapy needs?",
        type: "checkbox",
        options: [
          "Stress",
          "Anxiety",
          "Depression",
          "Relationship Issues",
          "Self-Esteem",
          "Family Conflict",
          "Grief",
          "Other",
        ],
      },
      {
        id: "therapyExperience",
        question: "Have you been in therapy before?",
        type: "radio",
        options: ["Yes", "No"],
      },
      {
        id: "medication",
        question:
          "Are you currently taking any medication for mental health issues?",
        type: "radio",
        options: ["Yes", "No"],
        disclaimer:
          "This information helps us match you with the right therapist. We do not provide medical advice or diagnosis.",
      },
      {
        id: "availability",
        question: "When would you prefer to have your sessions?",
        type: "checkbox",
        options: [
          "Weekday mornings (9 am – 12 pm)",
          "Weekday afternoons (12 – 5 pm)",
          "Weekday evenings (5 – 9 pm)",
          "Saturday",
          "Sunday",
          "Flexible — any time works",
        ],
      },
      {
        id: "language",
        question: "Which language do you prefer for therapy?",
        type: "select",
        options: LANGUAGES,
        note: "English is our primary language. Others depend on therapist availability.",
      },
      {
        id: "therapistPreference",
        question: "Do you have a preference for a therapist's gender?",
        type: "radio",
        options: ["No Preference", "Male", "Female", "Non-binary"],
      },
      {
        id: "goal",
        question:
          "If therapy was helpful, what would feel different in your life after 1–2 months?",
        type: "textarea",
      },
      ...contactQuestions,
    ],
  };
};

function OrderSummary({ plan, answers, onConfirm, onBack, loading, error, signedIn, signInNeeded }) {
  const currency = plan?.currency ?? "INR";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100">
          <svg className="h-7 w-7 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <h2 className={`${display.className} text-xl font-semibold text-[#1e2d2a] sm:text-2xl`}>
          Review your order
        </h2>
        <p className="mt-1 text-sm text-[#5c6e6a]/70">
          Make sure everything looks right before proceeding
        </p>
      </div>

      {/* Plan card */}
      <div className="mb-5 overflow-hidden rounded-2xl border border-emerald-200/50 bg-gradient-to-br from-emerald-50/80 to-teal-50/40">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700/60">Your plan</p>
            <p className="mt-0.5 text-lg font-semibold text-[#1e2d2a]">{plan?.name}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-[#1e2d2a]">
              {formatPlanPrice(plan?.price, currency)}
            </p>
            <p className="text-xs text-[#5c6e6a]/60">
              {plan?.isSubscription ? "per month" : "one-time"}
            </p>
          </div>
        </div>
        {plan?.features && (
          <div className="border-t border-emerald-200/30 bg-white/40 px-5 py-3">
            <div className="flex flex-wrap gap-2">
              {plan.features.map((f, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-emerald-200/40 px-2.5 py-1 text-[11px] font-medium text-emerald-800">
                  <svg className="h-2.5 w-2.5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  {f.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Contact info */}
      <div className="mb-5 rounded-2xl border border-emerald-900/6 bg-white/60 px-5 py-4">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5c6e6a]/50">
          {signedIn ? "Booking as you" : "Contact details"}
        </p>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5c6e6a]/60">Email</span>
            <span className="truncate pl-3 text-sm font-medium text-[#1e2d2a]">{answers.email || "—"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5c6e6a]/60">Phone</span>
            <span className="text-sm font-medium text-[#1e2d2a]">{answers.phone || "—"}</span>
          </div>
        </div>
      </div>

      {/* Security badges */}
      <div className="mb-6 flex items-center justify-center gap-4">
        {[
          { icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>, text: "Secure" },
          { icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>, text: "Encrypted" },
          { icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>, text: "Verified" },
        ].map((b) => (
          <span key={b.text} className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700/60">
            {b.icon}
            {b.text}
          </span>
        ))}
      </div>

      {signInNeeded && (
        <div className="mb-4">
          <SignInToContinue email={signInNeeded.email} message={signInNeeded.message} returnTo="/questionnaire" />
        </div>
      )}

      {error && (
        <p className="mb-4 rounded-2xl border border-red-200/60 bg-red-50 px-4 py-3 text-[13px] text-red-700" role="alert">
          {error}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onBack}
          className="order-2 w-full rounded-full border-2 border-emerald-900/10 bg-white py-3.5 text-sm font-semibold text-[#3d4f4c] transition-all duration-200 hover:border-emerald-300/50 hover:bg-emerald-50/50 sm:order-1 sm:w-1/3"
        >
          Go back
        </button>
        <motion.button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          whileHover={!loading ? { scale: 1.01 } : {}}
          whileTap={!loading ? { scale: 0.98 } : {}}
          className={`group relative order-1 w-full overflow-hidden rounded-full py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-300 sm:order-2 sm:w-2/3 ${
            loading
              ? "cursor-not-allowed bg-[#5c6e6a]/30 shadow-none"
              : "bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 shadow-emerald-900/20 hover:shadow-xl hover:shadow-emerald-900/25"
          }`}
        >
          <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-200%] transition-transform duration-700 group-hover:translate-x-[200%]" />
          {loading ? (
            <span className="relative inline-flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden />
              {plan?.name === "Community Care" ? "Connecting to payment…" : "Loading…"}
            </span>
          ) : plan?.name === "Community Care" ? (
            <span className="relative inline-flex items-center justify-center gap-2">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              Pay {formatPlanPrice(plan?.price, currency)}
              {plan?.isSubscription ? "/mo" : ""}
            </span>
          ) : (
            <span className="relative inline-flex items-center justify-center gap-2">
              Choose your therapist
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
            </span>
          )}
        </motion.button>
      </div>

      {plan?.name === "Community Care" && <PaymentTerms className="mt-4" monthly />}
      <p className="mt-4 text-center text-[11px] text-[#5c6e6a]/50">
        Powered by Cashfree &middot; PCI DSS compliant
      </p>
    </motion.div>
  );
}

export default function Questionnaire() {
  const router = useRouter();
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [planName, setPlanName] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [phoneCode, setPhoneCode] = useState("+91");
  const [phoneError, setPhoneError] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [signInNeeded, setSignInNeeded] = useState(null); // { email, message }
  // Signed-in members: their email (and phone, if we have it) are already known.
  const { me } = useMyPlans();

  const isCommunity = planName === "Community Care";
  const [therapistCount, setTherapistCount] = useState(null);

  useEffect(() => {
    if (!planName || planName === "Community Care") return;
    let cancelled = false;
    fetch("/api/therapists")
      .then((r) => (r.ok ? r.json() : null))
      .then((list) => {
        if (!cancelled && Array.isArray(list)) setTherapistCount(list.length);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [planName]);

  const plan = useMemo(() => {
    if (!planName) return null;
    return config.stripe.plans.find((p) => p.name === planName) || null;
  }, [planName]);

  useEffect(() => {
    // Back from the sign-in link: put their answers back and go straight to the summary.
    const resumed = restoreCheckout();
    const priceId = sessionStorage.getItem("selectedPriceId");
    const p = config.stripe.plans.find((p) => p.priceId === priceId);
    // No (or an outdated) plan selected, e.g. opened /questionnaire directly: pick a plan first.
    if (!p) {
      router.replace("/#pricing");
      return;
    }
    setPlanName(p.name);
    if (resumed) {
      try {
        const saved = JSON.parse(sessionStorage.getItem("questionnaireAnswers") || "null");
        if (saved && typeof saved === "object") {
          setAnswers(saved);
          setPhoneCode(sessionStorage.getItem("phoneCode") || "+91");
          setShowSummary(true);
        }
      } catch {
        /* start the form again */
      }
    }
  }, [router]);

  const allQuestions = buildQuestions();
  const known = { email: me?.email, phone: me?.phone };
  // Contact questions come last, so dropping the known ones never shifts earlier steps.
  const questions = (allQuestions[planName] || allQuestions["Advanced Care"]).filter((q) => !known[q.id]);
  const current = questions[Math.min(step, questions.length - 1)];
  const blockedReason = planName && me?.blocked?.[planName];
  // Therapy plans need someone to book with: don't ask the intake questions when nobody is listed yet.
  const noTherapistsYet = Boolean(planName) && !isCommunity && therapistCount === 0;
  const holdForm = Boolean(blockedReason) || noTherapistsYet;

  useEffect(() => {
    if (!me) return;
    setAnswers((prev) => ({ ...prev, email: me.email, ...(me.phone && { phone: me.phone }) }));
  }, [me]);

  const handleAnswer = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleCheckout = async () => {
    if (!isCommunity) {
      sessionStorage.setItem("questionnaireAnswers", JSON.stringify(answers));
      sessionStorage.setItem("phoneCode", phoneCode);
      // Sent here from a therapist's booking page: go back to it, not to the list.
      const resume = sessionStorage.getItem("resumeConfirmBooking") && sessionStorage.getItem("selectedTherapistId");
      sessionStorage.removeItem("resumeConfirmBooking");
      router.push(resume ? "/confirm-booking" : "/therapist-selection");
      return;
    }

    setLoading(true);
    setCheckoutError("");
    setSignInNeeded(null);
    try {
      const { email, phone, ...questionnaireAnswers } = answers;
      const priceId = sessionStorage.getItem("selectedPriceId");
      const fullPhone = String(phone || "").startsWith("+") ? phone : `${phoneCode}${phone}`;

      const response = await fetch("/api/cashfree/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceId,
          userInfo: { email, phone: fullPhone },
          questionnaireAnswers,
          successUrl: `${window.location.origin}/dashboard`,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (data.code === "SIGN_IN_REQUIRED") {
        // Park the answers so the sign-in link can bring them back here.
        sessionStorage.setItem("questionnaireAnswers", JSON.stringify(answers));
        sessionStorage.setItem("phoneCode", phoneCode);
        setSignInNeeded({ email, message: data.error });
        setLoading(false);
        return;
      }
      if (!response.ok) throw new Error(data.error || "We couldn't start the payment. Please try again.");

      if (data.type === "subscription") {
        const cashfreeEnv =
          process.env.NEXT_PUBLIC_CASHFREE_ENVIRONMENT === "PRODUCTION"
            ? "production"
            : "sandbox";
        const cashfree = await load({ mode: cashfreeEnv });
        await cashfree.subscriptionsCheckout({
          subsSessionId: data.subscriptionSessionId,
          redirectTarget: "_self",
        });
      } else if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Payment error:", error);
      setCheckoutError(error.message || "We couldn't start the payment. Please try again.");
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (current?.type === "tel") {
      const err = validatePhone(phoneCode, answers[current.id]);
      if (err) {
        setPhoneError(err);
        return;
      }
      setPhoneError("");
    }

    if (step < questions.length - 1) {
      setStep(step + 1);
      return;
    }
    setShowSummary(true);
  };

  const handleBack = () => {
    if (showSummary) {
      setShowSummary(false);
      return;
    }
    if (step > 0) setStep(step - 1);
  };

  const hasAnswer =
    answers[current?.id] &&
    (current?.type !== "checkbox" || answers[current.id].length > 0);

  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const emailValue = current?.type === "email" ? (answers[current.id] || "") : "";
  const emailTouched = current?.type === "email" && emailValue.length > 0;
  const emailInvalid = emailTouched && !isValidEmail(emailValue);

  const underage = current?.id === "age" && answers.age === UNDER_18;
  const canProceed =
    current &&
    !underage &&
    (current.optional || hasAnswer) &&
    (current.type !== "email" || isValidEmail(emailValue));

  const totalSteps = questions.length + 1;
  const currentStep = showSummary ? questions.length + 1 : step + 1;
  const progressPct = (currentStep / totalSteps) * 100;

  const inputClass =
    "w-full rounded-2xl border border-emerald-900/10 bg-white px-4 py-3.5 text-[#1e2d2a] shadow-sm outline-none transition-all duration-200 placeholder:text-[#5c6e6a]/40 focus:border-emerald-500/40 focus:ring-[3px] focus:ring-emerald-500/15 focus:shadow-md";

  const choiceShell = (active, disabled) =>
    `flex w-full cursor-pointer items-start gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200 ${
      disabled
        ? "cursor-not-allowed border-emerald-900/6 bg-emerald-50/15 opacity-40"
        : active
          ? "border-emerald-500/60 bg-gradient-to-br from-emerald-50/95 to-teal-50/50 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/10"
          : "border-emerald-900/8 bg-white hover:border-emerald-400/40 hover:bg-emerald-50/30 hover:shadow-sm"
    }`;

  if (!planName) {
    return (
      <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f6f9f7]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="absolute -right-20 top-0 h-[28rem] w-[28rem] rounded-full bg-emerald-200/30 blur-3xl" />
          <div className="absolute -left-16 top-1/3 h-72 w-72 rounded-full bg-sky-200/25 blur-3xl" />
        </div>
        <Header />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-20">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" aria-hidden />
          <p className="mt-5 text-sm font-medium text-[#5c6e6a]/70">
            Preparing your experience…
          </p>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f6f9f7]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -right-32 -top-20 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-emerald-200/25 via-teal-100/15 to-transparent blur-3xl" />
        <div className="absolute -left-16 top-1/3 h-80 w-80 rounded-full bg-gradient-to-br from-sky-100/25 to-transparent blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-gradient-to-t from-emerald-100/30 to-transparent blur-3xl" />
      </div>

      <Header />

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-12 lg:py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 text-center sm:mb-8"
        >
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {planName}
          </span>
          <h1
            className={`${display.className} mt-3 text-2xl font-semibold leading-[1.2] text-[#1e2d2a] sm:text-3xl`}
          >
            {noTherapistsYet
              ? "We\u2019re adding therapists"
              : blockedReason
              ? "You\u2019re covered"
              : showSummary
                ? "You\u2019re almost there"
                : "Tell us what you need"}
          </h1>
          <p className={`mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5c6e6a]/70 ${holdForm ? "hidden" : ""}`}>
            {showSummary
              ? "Review your details and proceed to secure checkout"
              : "Your answers help us match you with the right support."}
          </p>
        </motion.div>

        {/* Main card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-xl shadow-emerald-900/8 backdrop-blur-md sm:p-8"
        >
          {/* Progress */}
          <div className={holdForm ? "hidden" : "mb-7"}>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#5c6e6a]/70">
                {showSummary ? "Review & pay" : `Step ${step + 1} of ${questions.length}`}
              </span>
              <span className="font-semibold text-emerald-700/70">
                {Math.round(progressPct)}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-100/60" role="progressbar" aria-valuenow={Math.round(progressPct)} aria-valuemin={0} aria-valuemax={100}>
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-500"
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {noTherapistsYet ? (
              <motion.div key="no-therapists" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                <p className="text-sm leading-relaxed text-[#5c6e6a]">
                  We&apos;re verifying our first therapists right now, so {planName} can&apos;t be booked yet.
                  Nothing has been charged.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#5c6e6a]">
                  In the meantime, Community Care gives you our peer community and daily support for ₹79 a month.
                </p>
                <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                  <Link href="/#pricing" className="rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                    See Community Care
                  </Link>
                  <Link href="/contact" className="rounded-full px-6 py-2.5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-600/30 hover:bg-emerald-50">
                    Ask to be notified
                  </Link>
                </div>
              </motion.div>
            ) : blockedReason ? (
              <motion.div key="blocked" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
                <PlanAlreadyActive
                  reason={blockedReason}
                  currentPlan={me.currentPlan}
                  onUpgrade={(p) => {
                    setPlanName(p.name);
                    setStep(0);
                    setShowSummary(false);
                  }}
                />
              </motion.div>
            ) : showSummary ? (
              <OrderSummary
                key="summary"
                plan={plan}
                answers={answers}
                onConfirm={handleCheckout}
                onBack={handleBack}
                loading={loading}
                error={checkoutError}
                signedIn={Boolean(me)}
                signInNeeded={signInNeeded}
              />
            ) : (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                {current.disclaimer && (
                  <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200/50 bg-gradient-to-r from-amber-50/80 to-orange-50/40 px-4 py-3.5">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    <p className="text-sm leading-relaxed text-amber-900/80">
                      {current.disclaimer}
                    </p>
                  </div>
                )}

                <h2
                  className={`${display.className} mb-6 text-center text-xl font-medium leading-snug text-[#1e2d2a] sm:text-2xl`}
                >
                  {current.question}
                  {current.optional && (
                    <span className="mt-2 block font-sans text-sm font-normal text-[#5c6e6a]/60">
                      Optional — skip if you prefer
                    </span>
                  )}
                </h2>

                <div className="space-y-3">
                  {(current.type === "text" || current.type === "email") && (
                    <div>
                      <input
                        type={current.type}
                        className={`${inputClass} ${emailInvalid ? "border-red-300 focus:border-red-400 focus:ring-red-400/15" : ""}`}
                        placeholder={
                          current.type === "email"
                            ? "you@example.com"
                            : "Type your answer here"
                        }
                        value={answers[current.id] || ""}
                        onChange={(e) => handleAnswer(current.id, e.target.value)}
                      />
                      {emailInvalid && (
                        <p className="mt-2 flex items-center justify-center gap-1 text-xs text-red-500/80">
                          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                          Please enter a valid email address
                        </p>
                      )}
                    </div>
                  )}

                  {current.type === "textarea" && (
                    <div>
                      <textarea
                        rows={4}
                        className={`${inputClass} resize-none leading-relaxed`}
                        placeholder="Take your time — there's no wrong answer"
                        value={answers[current.id] || ""}
                        onChange={(e) => handleAnswer(current.id, e.target.value)}
                      />
                      <p className="mt-2 text-right text-[11px] text-[#5c6e6a]/40">
                        {(answers[current.id] || "").length}/500
                      </p>
                    </div>
                  )}

                  {current.type === "tel" && (
                    <div>
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <select
                          className={`${inputClass} sm:w-36 shrink-0 text-sm`}
                          value={phoneCode}
                          onChange={(e) => {
                            setPhoneCode(e.target.value);
                            setPhoneError("");
                          }}
                        >
                          {COUNTRY_CODES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="tel"
                          className={`${inputClass} ${phoneError ? "border-red-300 focus:border-red-400 focus:ring-red-400/15" : ""}`}
                          placeholder={`Phone number (${phoneDigitHint(phoneCode)})`}
                          value={answers[current.id] || ""}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/[^\d]/g, "");
                            handleAnswer(current.id, digits);
                            if (phoneError) setPhoneError("");
                          }}
                        />
                      </div>
                      {phoneError && (
                        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-red-500/80">
                          <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                          {phoneError}
                        </p>
                      )}
                      {!phoneError && (
                        <p className="mt-2 text-center text-[11px] text-[#5c6e6a]/45">
                          Expected: {phoneDigitHint(phoneCode)} (without country code)
                        </p>
                      )}
                    </div>
                  )}

                  {current.type === "select" && current.options && (
                    <div>
                      <div className="relative">
                        <select
                          className={`${inputClass} appearance-none pr-10`}
                          value={answers[current.id] || ""}
                          onChange={(e) => handleAnswer(current.id, e.target.value)}
                        >
                          <option value="">Choose one option</option>
                          {current.options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-emerald-800/40" aria-hidden>
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                        </span>
                      </div>
                      {underage && (
                        <div className="mt-3 rounded-2xl border border-amber-200/70 bg-amber-50 px-4 py-3 text-left text-[13px] leading-relaxed text-amber-950/90" role="alert">
                          Reliefy is for adults aged 18 and over, so we can&apos;t book sessions for you here. Please talk to
                          a parent, guardian or school counsellor. If you need to talk to someone now, find a free helpline at{" "}
                          <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline">findahelpline.com</a> (in India, Tele-MANAS{" "}
                          <a href="tel:14416" className="font-semibold underline">14416</a>, free, 24×7), or call your local
                          emergency number.
                        </div>
                      )}
                      {current.note && (
                        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-[#5c6e6a]/60">
                          <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
                          {current.note}
                        </p>
                      )}
                    </div>
                  )}

                  {current.type === "checkbox" && (
                    <div className="flex flex-col gap-2.5">
                      {current.options.map((option) => {
                        const selected = answers[current.id] || [];
                        const isChecked = selected.includes(option);
                        const atMax =
                          current.maxSelect &&
                          selected.length >= current.maxSelect;

                        return (
                          <label
                            key={option}
                            className={choiceShell(isChecked, !isChecked && atMax)}
                          >
                            <input
                              type="checkbox"
                              value={option}
                              className="mt-1 h-4 w-4 shrink-0 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500/40"
                              checked={isChecked}
                              disabled={!isChecked && atMax}
                              onChange={(e) => {
                                const updatedAnswers = e.target.checked
                                  ? [...selected, option]
                                  : selected.filter((ans) => ans !== option);
                                handleAnswer(current.id, updatedAnswers);
                              }}
                            />
                            <span className="text-[15px] leading-snug text-[#1e2d2a]">
                              {option}
                            </span>
                          </label>
                        );
                      })}
                      {current.maxSelect && (
                        <p className="text-center text-xs text-[#5c6e6a]/60">
                          Select up to {current.maxSelect}
                        </p>
                      )}
                    </div>
                  )}

                  {current.type === "radio" && (
                    <div className="flex flex-col gap-2.5">
                      {current.options.map((option) => {
                        const selected = answers[current.id] === option;
                        return (
                          <label
                            key={option}
                            className={choiceShell(selected, false)}
                          >
                            <input
                              type="radio"
                              name={current.id}
                              value={option}
                              className="mt-1 h-4 w-4 shrink-0 border-emerald-300 text-emerald-600 focus:ring-emerald-500/40"
                              checked={selected}
                              onChange={(e) =>
                                handleAnswer(current.id, e.target.value)
                              }
                            />
                            <span className="text-[15px] leading-snug text-[#1e2d2a]">
                              {option}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Navigation */}
                <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="order-2 w-full rounded-full border-2 border-emerald-900/10 bg-white py-3.5 text-sm font-semibold text-[#3d4f4c] transition-all duration-200 hover:border-emerald-300/50 hover:bg-emerald-50/50 sm:order-1 sm:w-1/2"
                    >
                      Back
                    </button>
                  )}
                  <motion.button
                    type="button"
                    onClick={handleNext}
                    whileHover={canProceed ? { scale: 1.01 } : {}}
                    whileTap={canProceed ? { scale: 0.98 } : {}}
                    className={`group relative order-1 overflow-hidden rounded-full py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                      step > 0 ? "w-full sm:w-1/2 sm:order-2" : "w-full"
                    } ${
                      canProceed
                        ? "bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 shadow-emerald-900/20 hover:shadow-xl"
                        : "cursor-not-allowed bg-[#5c6e6a]/25 shadow-none"
                    }`}
                    disabled={!canProceed}
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-200%] transition-transform duration-700 group-hover:translate-x-[200%]" />
                    <span className="relative">
                      {step < questions.length - 1 ? (
                        current.optional && !hasAnswer ? (
                          "Skip for now"
                        ) : (
                          <span className="inline-flex items-center gap-1.5">
                            Continue
                            <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          Review order
                          <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                        </span>
                      )}
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!showSummary && !holdForm && (
            <p className="mt-8 text-center text-xs leading-relaxed text-[#5c6e6a]/55">
              Your responses are used only to personalize your care — we treat
              them with respect and confidentiality.
            </p>
          )}
        </motion.div>

        {/* Plan indicator strip */}
        {!showSummary && !holdForm && plan && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-white/50 border border-emerald-900/5 px-5 py-3 backdrop-blur-sm"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100/80 text-emerald-600">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-[#1e2d2a]">{plan.name}</p>
              <p className="text-[11px] text-[#5c6e6a]/55">
                {formatPlanPrice(plan.price, plan.currency ?? "INR")}
                {plan.isSubscription ? "/mo" : " one-time"}
              </p>
            </div>
            <div className="ml-auto">
              <span className="rounded-full bg-emerald-50 border border-emerald-200/40 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                Selected
              </span>
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </main>
  );
}
