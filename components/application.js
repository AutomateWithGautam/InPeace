"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Fraunces } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { serializeTherapistAnswersForStorage } from "@/lib/serializeTherapistAnswers";
import { MAX_BIO, MAX_PHOTO_BYTES, normalizeCalendly } from "@/lib/therapistProfile";
import {
  COUNTRY_OPTIONS,
  LANGUAGE_OPTIONS,
  PHONE_COUNTRY_CODES,
  validatePhone,
  phoneDigitHint,
} from "@/lib/therapistSignupConstants";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const questions = [
  { id: "firstName", question: "First name", type: "text", required: true },
  { id: "lastName", question: "Last name", type: "text", required: true },
  { id: "email", question: "Email address", type: "email", required: true },
  {
    id: "phone",
    question: "Phone number",
    type: "phoneIntl",
    required: true,
  },
  {
    id: "country",
    question: "Country where you practice",
    type: "select",
    options: COUNTRY_OPTIONS,
    required: true,
  },
  {
    id: "yearsOfExperience",
    question: "Years of experience",
    type: "number",
    required: true,
  },
  {
    id: "therapyTypes",
    question: "Types of therapy you offer",
    type: "checkbox",
    options: [
      "Cognitive Behavioral Therapy",
      "Psychodynamic Therapy",
      "Humanistic Therapy",
      "Integrative Therapy",
      "Other",
    ],
    required: true,
  },
  {
    id: "specialties",
    question: "Specialties",
    type: "checkbox",
    options: [
      "Anxiety",
      "Depression",
      "Relationship Issues",
      "Trauma",
      "LGBTQ+",
      "Substance Abuse",
      "Eating Disorders",
      "Other",
    ],
    required: true,
  },
  {
    id: "clientFocus",
    question: "Who do you work with?",
    type: "checkbox",
    options: [
      "Adults",
      "Adolescents",
      "Children",
      "Elderly",
      "Couples",
      "Families",
      "Other",
    ],
    required: true,
  },
  {
    id: "language",
    question: "Primary language for sessions",
    type: "select",
    options: LANGUAGE_OPTIONS,
    required: true,
  },
  {
    id: "availability",
    question: "When are you available for sessions?",
    type: "availabilitySchedule",
    required: true,
  },
  {
    id: "calendly",
    question: "Calendly or booking link",
    type: "url",
    required: true,
  },
  {
    id: "bio",
    question: "Professional bio",
    type: "textarea",
    required: true,
  },
  {
    id: "photo",
    question: "Professional photo (optional)",
    type: "file",
    required: false,
    optional: true,
  },
];

const requirements = [
  "Bachelor's degree or higher in Psychology, Counseling, or a related field.",
  "Valid certification from RCI (Rehabilitation Council of India) or equivalent accreditation.",
  "Minimum 2+ years of counselling or therapy experience.",
  "Experience in online counseling or telehealth is preferred.",
  "Proficiency in English and at least one regional language.",
  "Access to a desktop or laptop with stable internet.",
];

const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

function isValidHttpUrl(value) {
  const trimmed = String(value).trim();
  if (!trimmed) return false;
  try {
    const withProto = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const u = new URL(withProto);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function TherapistSignup() {
  const router = useRouter();
  const [answers, setAnswers] = useState({
    phoneCode: "+91",
    phoneDigits: "",
    availability: WEEKDAYS.map((day) => ({ day, enabled: false, startTime: "09:00", endTime: "17:00" })),
  });
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);

  const current = questions[step];
  const totalSteps = questions.length;
  const progressPct = ((step + 1) / totalSteps) * 100;

  const inputClass =
    "w-full rounded-2xl border border-emerald-900/12 bg-white/90 px-4 py-3.5 text-[#1e2d2a] shadow-sm shadow-emerald-900/5 outline-none transition placeholder:text-[#5c6e6a]/45 focus:border-emerald-600/40 focus:ring-2 focus:ring-emerald-500/25";

  const choiceShell = (active) =>
    `flex w-full cursor-pointer items-start gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200 ${
      active
        ? "border-emerald-600/70 bg-gradient-to-br from-emerald-50/95 to-teal-50/50 shadow-[0_12px_32px_-12px_rgba(30,90,70,0.28)] ring-1 ring-emerald-600/15"
        : "border-emerald-900/10 bg-white/70 hover:border-emerald-600/35 hover:bg-emerald-50/40"
    }`;

  const setField = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: "" }));
  };

  const hasValueForQuestion = (q, a) => {
    if (q.optional === true) return true;

    if (q.type === "availabilitySchedule") {
      const slots = a.availability;
      return Array.isArray(slots) && slots.some((s) => s.enabled);
    }
    if (q.type === "checkbox") {
      const v = a[q.id];
      return Array.isArray(v) && v.length > 0;
    }
    if (q.type === "file") {
      return a[q.id] instanceof File;
    }
    if (q.type === "number") {
      const v = a[q.id];
      return v !== "" && v !== undefined && v !== null;
    }
    if (q.type === "phoneIntl") {
      const digits = String(a.phoneDigits || "").replace(/\D/g, "");
      if (!a.phoneCode || !digits) return false;
      return !validatePhone(a.phoneCode, digits);
    }
    if (q.type === "select" && q.id === "country") {
      if (!a.country) return false;
      if (a.country === "Other") {
        return Boolean(String(a.countryOther || "").trim());
      }
      return true;
    }
    if (q.type === "select" && q.id === "language") {
      if (!a.language) return false;
      if (a.language === "Other") {
        return Boolean(String(a.languageOther || "").trim());
      }
      return true;
    }
    return Boolean(String(a[q.id] || "").trim());
  };

  const canProceed = current ? hasValueForQuestion(current, answers) : false;

  const validateField = (q, a) => {
    if (q.optional === true) return "";

    if (q.required && !hasValueForQuestion(q, a)) {
      return "This field is required.";
    }

    switch (q.id) {
      case "email": {
        const v = String(a.email || "").trim();
        if (!v) return "Email is required.";
        if (!EMAIL_REGEX.test(v)) {
          return "Enter a valid email (e.g. name@domain.com).";
        }
        break;
      }
      case "phone": {
        const err = validatePhone(a.phoneCode, a.phoneDigits);
        if (err) return err;
        break;
      }
      case "country": {
        if (!a.country) return "Select your country.";
        if (a.country === "Other" && !String(a.countryOther || "").trim()) {
          return "Please specify your country.";
        }
        break;
      }
      case "language": {
        if (!a.language) return "Select a language.";
        if (a.language === "Other" && !String(a.languageOther || "").trim()) {
          return "Please specify the language.";
        }
        break;
      }
      case "yearsOfExperience": {
        const n = Number(a.yearsOfExperience);
        if (isNaN(n) || n < 0 || n > 100) {
          return "Enter a valid number of years (0–100).";
        }
        break;
      }
      case "calendly": {
        const v = String(a.calendly || "").trim();
        if (!v) return "A booking link is required.";
        if (!isValidHttpUrl(/^https?:\/\//i.test(v) ? v : `https://${v}`) || normalizeCalendly(v).error) {
          return "Use your Calendly link (e.g. https://calendly.com/your-name/session).";
        }
        break;
      }
      case "availability": {
        const slots = a.availability;
        if (!Array.isArray(slots) || !slots.some((s) => s.enabled)) {
          return "Select at least one day of availability.";
        }
        break;
      }
      default:
        break;
    }

    return "";
  };

  const [submittingQuestionnaire, setSubmittingQuestionnaire] = useState(false);

  const handleNext = async () => {
    const err = validateField(current, answers);
    if (err) {
      setErrors((prev) => ({ ...prev, [current.id]: err }));
      return;
    }

    if (step < totalSteps - 1) {
      setStep((prev) => prev + 1);
      return;
    }

    setSubmittingQuestionnaire(true);
    try {
      const national = String(answers.phoneDigits || "").replace(/\D/g, "");
      const fullPhone = `${answers.phoneCode || ""}${national}`;
      const payload = {
        ...answers,
        phoneFull: fullPhone,
      };

      const serialized = await serializeTherapistAnswersForStorage(payload);
      sessionStorage.setItem(
        "therapistSignupAnswers",
        JSON.stringify(serialized)
      );
      router.push("/therapist-info");
    } finally {
      setSubmittingQuestionnaire(false);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep((prev) => prev - 1);
  };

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
            Therapist questionnaire
          </p>
          <h1
            className={`${display.className} mt-2 text-2xl font-medium leading-[1.2] text-[#1e2d2a] sm:text-3xl`}
          >
            Join our therapist network
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#3d4f4c]/80">
            A short application to understand your background and specialties.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-emerald-900/8 bg-white/80 p-6 shadow-[0_25px_60px_-20px_rgba(30,60,50,0.18)] ring-1 ring-emerald-900/5 backdrop-blur-md sm:p-8">
          <div className="mb-8">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5c6e6a]/90">
              <span>
                Step {step + 1} of {totalSteps}
              </span>
              <span className="rounded-full bg-emerald-100/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-900/75">
                Therapist onboarding
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-emerald-900/10"
              role="progressbar"
              aria-valuenow={Math.round(progressPct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <h2
            className={`${display.className} mb-6 text-center text-xl font-medium leading-snug text-[#1e2d2a] sm:text-2xl`}
          >
            {current.question}
          </h2>

          <div className="space-y-4">
            {(current.type === "text" || current.type === "email") && (
              <input
                type={current.type === "email" ? "email" : "text"}
                className={inputClass}
                placeholder={
                  current.type === "email" ? "you@example.com" : "Type your answer"
                }
                value={answers[current.id] || ""}
                onChange={(e) => {
                  let value = e.target.value;
                  if (current.id === "firstName" || current.id === "lastName") {
                    value = value.replace(/[^A-Za-z\s]/g, "");
                  }
                  setField(current.id, value);
                }}
              />
            )}

            {current.type === "phoneIntl" && (
              <div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <select
                    className={`${inputClass} shrink-0 text-sm sm:w-44`}
                    value={answers.phoneCode || "+91"}
                    onChange={(e) => setField("phoneCode", e.target.value)}
                  >
                    {PHONE_COUNTRY_CODES.map((c) => (
                      <option key={c.label} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    className={`${inputClass} ${errors.phone ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder={`Phone number (${phoneDigitHint(answers.phoneCode || "+91")})`}
                    value={answers.phoneDigits || ""}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "");
                      setField("phoneDigits", digits);
                    }}
                  />
                </div>
                {!errors.phone && (
                  <p className="mt-2 text-center text-[11px] text-[#5c6e6a]/45">
                    Expected: {phoneDigitHint(answers.phoneCode || "+91")} (without country code)
                  </p>
                )}
              </div>
            )}

            {current.type === "select" && current.options && (
              <div className="space-y-3">
                <div className="relative">
                  <select
                    className={`${inputClass} appearance-none pr-10`}
                    value={answers[current.id] || ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setField(current.id, v);
                      if (current.id === "country" && v !== "Other") {
                        setField("countryOther", "");
                      }
                      if (current.id === "language" && v !== "Other") {
                        setField("languageOther", "");
                      }
                    }}
                  >
                    <option value="">Choose one option</option>
                    {current.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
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
                {current.id === "country" && answers.country === "Other" && (
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Type your country"
                    value={answers.countryOther || ""}
                    onChange={(e) => setField("countryOther", e.target.value)}
                  />
                )}
                {current.id === "language" && answers.language === "Other" && (
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Type your language"
                    value={answers.languageOther || ""}
                    onChange={(e) => setField("languageOther", e.target.value)}
                  />
                )}
              </div>
            )}

            {current.type === "number" && (
              <input
                type="text"
                className={inputClass}
                placeholder="Enter years (0–100)"
                value={answers[current.id] ?? ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/[^0-9]/g, "");
                  const normalized =
                    numericValue === ""
                      ? ""
                      : Math.min(100, Math.max(0, Number(numericValue)));
                  setField(current.id, normalized);
                }}
              />
            )}

            {current.type === "textarea" && (
              <textarea
                className={`${inputClass} min-h-28 resize-y`}
                placeholder="Type your answer"
                maxLength={MAX_BIO}
                value={answers[current.id] || ""}
                onChange={(e) => setField(current.id, e.target.value)}
              />
            )}

            {current.type === "url" && (
              <input
                type="url"
                className={inputClass}
                placeholder="https://calendly.com/your-username"
                value={answers.calendly || ""}
                onChange={(e) => setField("calendly", e.target.value)}
              />
            )}

            {current.type === "file" && (
              <div className="rounded-2xl border border-emerald-900/10 bg-white/75 p-4">
                <p className="mb-3 text-sm text-[#3d4f4c]/85">
                  Optional — add a headshot if you&apos;d like. You can continue
                  without uploading.
                </p>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className={`${inputClass} cursor-pointer file:mr-4 file:rounded-full file:border-0 file:bg-emerald-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-900`}
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (file && !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
                      e.target.value = "";
                      setField(current.id, null);
                      setErrors((prev) => ({ ...prev, [current.id]: "Please use a JPG, PNG or WebP photo." }));
                      return;
                    }
                    if (file && file.size > MAX_PHOTO_BYTES) {
                      e.target.value = "";
                      setField(current.id, null);
                      setErrors((prev) => ({ ...prev, [current.id]: "Photo must be under 500 KB. Try a smaller or cropped image." }));
                      return;
                    }
                    setErrors((prev) => ({ ...prev, [current.id]: "" }));
                    setField(current.id, file);
                  }}
                />
                {answers[current.id] instanceof File && (
                  <div className="mt-3 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={URL.createObjectURL(answers[current.id])}
                      alt="Preview"
                      className="h-16 w-16 rounded-xl border border-emerald-900/10 object-cover shadow-sm"
                    />
                    <div>
                      <p className="text-xs font-medium text-[#1e2d2a]">
                        {answers[current.id].name}
                      </p>
                      <p className="text-[10px] text-[#5c6e6a]/60">
                        {(answers[current.id].size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {current.type === "availabilitySchedule" && (
              <div className="space-y-2.5">
                <p className="mb-1 text-xs leading-relaxed text-[#5c6e6a]/75">
                  Select the days you&apos;re available and set your working hours.
                </p>
                {answers.availability.map((slot, i) => (
                  <div
                    key={slot.day}
                    className={`flex flex-col gap-2.5 rounded-2xl border-2 px-4 py-3 transition-all duration-200 sm:flex-row sm:items-center ${
                      slot.enabled
                        ? "border-emerald-600/50 bg-gradient-to-br from-emerald-50/90 to-teal-50/40 ring-1 ring-emerald-600/10"
                        : "border-emerald-900/8 bg-white/60"
                    }`}
                  >
                    <label className="flex min-w-[120px] cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={slot.enabled}
                        onChange={(e) => {
                          const updated = [...answers.availability];
                          updated[i] = { ...updated[i], enabled: e.target.checked };
                          setField("availability", updated);
                        }}
                        className="h-4 w-4 shrink-0 rounded border-emerald-900/25 text-emerald-700 focus:ring-emerald-500/40"
                      />
                      <span className={`text-sm font-medium ${slot.enabled ? "text-[#1e2d2a]" : "text-[#5c6e6a]/70"}`}>
                        {slot.day.slice(0, 3)}
                      </span>
                    </label>
                    {slot.enabled && (
                      <div className="flex items-center gap-2 pl-7 sm:ml-auto sm:pl-0">
                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={(e) => {
                            const updated = [...answers.availability];
                            updated[i] = { ...updated[i], startTime: e.target.value };
                            setField("availability", updated);
                          }}
                          className="rounded-xl border border-emerald-900/12 bg-white/90 px-3 py-2 text-xs text-[#1e2d2a] shadow-sm outline-none focus:border-emerald-600/40 focus:ring-2 focus:ring-emerald-500/25"
                        />
                        <span className="text-xs text-[#5c6e6a]/60">to</span>
                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={(e) => {
                            const updated = [...answers.availability];
                            updated[i] = { ...updated[i], endTime: e.target.value };
                            setField("availability", updated);
                          }}
                          className="rounded-xl border border-emerald-900/12 bg-white/90 px-3 py-2 text-xs text-[#1e2d2a] shadow-sm outline-none focus:border-emerald-600/40 focus:ring-2 focus:ring-emerald-500/25"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {current.type === "checkbox" && (
              <div className="flex flex-col gap-3">
                {current.options.map((option) => {
                  const selected = answers[current.id] || [];
                  const isChecked = selected.includes(option);
                  return (
                    <label key={option} className={choiceShell(isChecked)}>
                      <input
                        type="checkbox"
                        value={option}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-emerald-900/25 text-emerald-700 focus:ring-emerald-500/40"
                        checked={isChecked}
                        onChange={(e) => {
                          const updatedAnswers = e.target.checked
                            ? [...selected, option]
                            : selected.filter((ans) => ans !== option);
                          setField(current.id, updatedAnswers);
                        }}
                      />
                      <span className="text-[15px] leading-snug text-[#1e2d2a]">
                        {option}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {errors[current.id] && (
              <p className="text-sm text-red-500">{errors[current.id]}</p>
            )}
          </div>

          <div className="mt-8 flex gap-4">
            {step > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="w-1/2 rounded-full border-2 border-emerald-900/15 bg-white/70 py-3.5 text-sm font-semibold text-[#3d4f4c] transition hover:border-emerald-700/35 hover:bg-emerald-50/50"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className={`${
                step > 0 ? "w-1/2" : "w-full"
              } rounded-full py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition ${
                canProceed && !submittingQuestionnaire
                  ? "bg-gradient-to-r from-emerald-700/95 to-teal-700/90 hover:from-emerald-700 hover:to-teal-700"
                  : "cursor-not-allowed bg-[#5c6e6a]/35"
              }`}
              disabled={!canProceed || submittingQuestionnaire}
            >
              {submittingQuestionnaire ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Processing…
                </span>
              ) : step < totalSteps - 1 ? (
                "Continue"
              ) : (
                "Submit and continue"
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-[1.5rem] border border-emerald-900/8 bg-white/70 p-6 shadow-[0_20px_40px_-28px_rgba(30,60,50,0.2)] ring-1 ring-emerald-900/5">
          <h3 className="text-lg font-semibold text-[#1e2d2a]">Requirements</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#3d4f4c]/90">
            {requirements.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700/70" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-[#5c6e6a]/80">
            Interns and candidates without formal certification may not be eligible.
          </p>
        </div>
      </div>

      <Footer />
    </main>
  );
}
