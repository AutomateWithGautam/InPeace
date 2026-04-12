"use client";
import { useState, useEffect } from "react";
import { load } from "@cashfreepayments/cashfree-js";
import { motion, AnimatePresence } from "framer-motion";
import { Fraunces } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import config from "@/config";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const COUNTRY_CODES = [
  { code: "+91", label: "IN +91" },
  { code: "+1", label: "US +1" },
  { code: "+44", label: "UK +44" },
  { code: "+61", label: "AU +61" },
  { code: "+86", label: "CN +86" },
  { code: "+81", label: "JP +81" },
  { code: "+82", label: "KR +82" },
  { code: "+66", label: "TH +66" },
  { code: "+84", label: "VN +84" },
  { code: "+60", label: "MY +60" },
  { code: "+62", label: "ID +62" },
  { code: "+94", label: "LK +94" },
  { code: "+65", label: "SG +65" },
  { code: "+852", label: "HK +852" },
  { code: "+886", label: "TW +886" },
  { code: "+63", label: "PH +63" },
  { code: "+971", label: "AE +971" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+39", label: "IT +39" },
];

const buildQuestions = (countries, ageGroups) => {
  const countryQ = {
    id: "country",
    question: "Which country are you in?",
    type: "select",
    options: countries,
  };
  const ageQ = {
    id: "age",
    question: "What is your age group?",
    type: "select",
    options: ageGroups,
  };
  const contactQuestions = [
    { id: "email", question: "What's your email address?", type: "email" },
    { id: "phone", question: "What's your phone number?", type: "tel" },
  ];

  return {
    "Community Care": [
      countryQ,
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
        type: "text",
      },
      {
        id: "communicationPreference",
        question: "How do you prefer to communicate?",
        type: "radio",
        options: ["Video", "Audio", "Chat"],
      },
      {
        id: "language",
        question: "Which language do you prefer?",
        type: "text",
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
        id: "communicationPreference",
        question: "How do you prefer to communicate with a therapist?",
        type: "radio",
        options: ["Video Calls", "Phone Calls", "Messaging", "No preference"],
      },
      {
        id: "availability",
        question: "What days are you available for therapy sessions?",
        type: "checkbox",
        options: [
          "Weekdays",
          "Weekends",
          "Mornings",
          "Afternoons",
          "Evenings",
        ],
      },
      {
        id: "language",
        question: "Which language do you prefer for therapy?",
        type: "text",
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
        type: "text",
      },
      ...contactQuestions,
    ],
  };
};

export default function Questionnaire() {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [countries, setCountries] = useState();
  const [ageGroups, setAgeGroups] = useState();
  const [planName, setPlanName] = useState(null);
  const [loading, setLoading] = useState(false);
  const [phoneCode, setPhoneCode] = useState("+91");

  useEffect(() => {
    const priceId = sessionStorage.getItem("selectedPriceId");
    const plan = config.stripe.plans.find((p) => p.priceId === priceId);
    setPlanName(plan?.name || "Advanced Care");

    const fetchCountries = async () => {
      try {
        const response = await fetch("https://restcountries.com/v3.1/all");
        const data = await response.json();
        const countryNames = data.map((country) => country.name.common).sort();
        setCountries(countryNames);
      } catch (error) {
        console.error("Error fetching countries:", error);
        setCountries(["India", "Canada", "United Kingdom", "Australia" , "United States", "China", "Japan", "Korea", "Thailand", "Vietnam", "Malaysia", "Indonesia", "Srilanka", "Singapore", "Hong Kong", "Taiwan","Philippines", "Other"]);
      }
    };

    const generateAgeGroups = () => {
      setAgeGroups([
        "13–17",
        "18–24",
        "25–34",
        "35–44",
        "45–54",
        "55–64",
        "65+",
      ]);
    };

    if (!countries) fetchCountries();
    generateAgeGroups();
  }, [countries]);

  const allQuestions = buildQuestions(countries, ageGroups);
  const questions = allQuestions[planName] || allQuestions["Advanced Care"];
  const current = questions[step];

  const handleAnswer = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleNext = async () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    try {
      const { email, phone, ...questionnaireAnswers } = answers;
      const priceId = sessionStorage.getItem("selectedPriceId");
      const fullPhone = `${phoneCode}${phone}`;

      const response = await fetch("/api/cashfree/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceId,
          userInfo: { email, phone: fullPhone },
          questionnaireAnswers,
          successUrl: `${window.location.origin}/dashboard`,
          cancelUrl: `${window.location.origin}/cancel`,
        }),
      });

      const data = await response.json();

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
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const hasAnswer =
    answers[current.id] &&
    (current.type !== "checkbox" || answers[current.id].length > 0);

  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const emailValue = current.type === "email" ? (answers[current.id] || "") : "";
  const emailTouched = current.type === "email" && emailValue.length > 0;
  const emailInvalid = emailTouched && !isValidEmail(emailValue);

  const canProceed =
    (current.optional || hasAnswer) &&
    (current.type !== "email" || isValidEmail(emailValue));

  const progressPct = ((step + 1) / questions.length) * 100;

  const inputClass =
    "w-full rounded-2xl border border-emerald-900/12 bg-white/90 px-4 py-3.5 text-[#1e2d2a] shadow-sm shadow-emerald-900/5 outline-none transition placeholder:text-[#5c6e6a]/45 focus:border-emerald-600/40 focus:ring-2 focus:ring-emerald-500/25";

  const choiceShell = (active, disabled) =>
    `flex w-full cursor-pointer items-start gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200 ${
      disabled
        ? "cursor-not-allowed border-emerald-900/8 bg-emerald-50/20 opacity-45"
        : active
          ? "border-emerald-600/70 bg-gradient-to-br from-emerald-50/95 to-teal-50/50 shadow-[0_12px_32px_-12px_rgba(30,90,70,0.28)] ring-1 ring-emerald-600/15"
          : "border-emerald-900/10 bg-white/70 hover:border-emerald-600/35 hover:bg-emerald-50/40"
    }`;

  if (!planName) {
    return (
      <main className="relative flex min-h-screen flex-col overflow-hidden bg-[linear-gradient(165deg,#f7faf8_0%,#f2f7f5_45%,#eef4f8_100%)]">
        <div
          className="pointer-events-none absolute -right-20 top-0 h-[28rem] w-[28rem] rounded-full bg-emerald-200/35 blur-3xl sm:right-0"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-16 top-1/3 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl"
          aria-hidden
        />
        <Header />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-20">
          <div
            className="h-12 w-12 animate-spin rounded-full border-2 border-emerald-600/40 border-t-emerald-700"
            aria-hidden
          />
          <p className="mt-6 text-sm font-medium text-[#5c6e6a]/90">
            Preparing your experience…
          </p>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[linear-gradient(165deg,#f7faf8_0%,#f2f7f5_45%,#eef4f8_100%)]">
      <div
        className="pointer-events-none absolute -right-20 top-0 h-[28rem] w-[28rem] rounded-full bg-emerald-200/35 blur-3xl sm:right-0"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-16 top-1/3 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-teal-100/50 blur-3xl"
        aria-hidden
      />

      <Header />

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-12 lg:py-16">
        <div className="mb-6 text-center sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-900/50">
            A few gentle questions
          </p>
          <h1
            className={`${display.className} mt-2 text-2xl font-medium leading-[1.2] text-[#1e2d2a] sm:text-3xl`}
          >
            Tell us what you need — we&apos;ll take it from here.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#3d4f4c]/80">
            There&apos;s no rush. Your answers help us match you with the right
            support. You can go back anytime.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-emerald-900/8 bg-white/80 p-6 shadow-[0_25px_60px_-20px_rgba(30,60,50,0.18)] ring-1 ring-emerald-900/5 backdrop-blur-md sm:p-8">
          <div className="mb-8">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5c6e6a]/90">
              <span>
                Step {step + 1} of {questions.length}
              </span>
              <span className="rounded-full bg-emerald-100/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-900/75">
                {planName}
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-emerald-900/10"
              role="progressbar"
              aria-valuenow={Math.round(progressPct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500"
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 22 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
              {current.disclaimer && (
                <div className="mb-6 rounded-2xl border border-emerald-900/12 bg-emerald-50/90 px-4 py-3 text-sm leading-relaxed text-emerald-950/85">
                  {current.disclaimer}
                </div>
              )}

              <h2
                className={`${display.className} mb-6 text-center text-xl font-medium leading-snug text-[#1e2d2a] sm:text-2xl`}
              >
                {current.question}
                {current.optional && (
                  <span className="mt-2 block font-sans text-sm font-normal text-[#5c6e6a]/70">
                    Optional — skip if you prefer
                  </span>
                )}
              </h2>

              <div className="space-y-4">
                {(current.type === "text" || current.type === "email") && (
                  <div>
                    <input
                      type={current.type}
                      className={`${inputClass} ${emailInvalid ? "border-red-400/70 focus:border-red-500/60 focus:ring-red-400/20" : ""}`}
                      placeholder={
                        current.type === "email"
                          ? "you@example.com"
                          : "Type your answer here"
                      }
                      value={answers[current.id] || ""}
                      onChange={(e) => handleAnswer(current.id, e.target.value)}
                    />
                    {emailInvalid && (
                      <p className="mt-2 text-center text-xs text-red-500/85">
                        Please enter a valid email address
                      </p>
                    )}
                  </div>
                )}

                {current.type === "tel" && (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <select
                      className={`${inputClass} sm:w-36 shrink-0 text-sm`}
                      value={phoneCode}
                      onChange={(e) => setPhoneCode(e.target.value)}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      className={inputClass}
                      placeholder="Phone number (digits only)"
                      value={answers[current.id] || ""}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^\d]/g, "");
                        handleAnswer(current.id, digits);
                      }}
                    />
                  </div>
                )}

                {current.type === "select" && current.options && (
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
                    <span
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-emerald-800/50"
                      aria-hidden
                    >
                      ▾
                    </span>
                  </div>
                )}

                {current.type === "checkbox" && (
                  <div className="flex flex-col gap-3">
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
                            className="mt-1 h-4 w-4 shrink-0 rounded border-emerald-900/25 text-emerald-700 focus:ring-emerald-500/40"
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
                      <p className="text-center text-xs text-[#5c6e6a]/75">
                        Select up to {current.maxSelect}
                      </p>
                    )}
                  </div>
                )}

                {current.type === "radio" && (
                  <div className="flex flex-col gap-3">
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
                            className="mt-1 h-4 w-4 shrink-0 border-emerald-900/25 text-emerald-700 focus:ring-emerald-500/40"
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
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            {step > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="order-2 w-full rounded-full border-2 border-emerald-900/15 bg-white/70 py-3.5 text-sm font-semibold text-[#3d4f4c] transition hover:border-emerald-700/35 hover:bg-emerald-50/50 sm:order-1 sm:w-1/2"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className={`order-1 rounded-full py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                step > 0 ? "w-full sm:w-1/2 sm:order-2" : "w-full"
              } ${
                canProceed && !loading
                  ? "bg-gradient-to-r from-emerald-700/95 to-teal-700/90 hover:from-emerald-700 hover:to-teal-700"
                  : "cursor-not-allowed bg-[#5c6e6a]/35"
              }`}
              disabled={!canProceed || loading}
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    aria-hidden
                  />
                  Preparing checkout…
                </span>
              ) : step < questions.length - 1 ? (
                current.optional && !hasAnswer ? (
                  "Skip for now"
                ) : (
                  "Continue"
                )
              ) : (
                "Continue to payment"
              )}
            </button>
          </div>

          <p className="mt-8 text-center text-xs leading-relaxed text-[#5c6e6a]/75">
            Your responses are used only to personalize your care — we treat
            them with respect and confidentiality.
          </p>
        </div>
      </div>

      <Footer />
    </main>
  );
}
