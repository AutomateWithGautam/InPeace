"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { COUNTRY_OPTIONS, PHONE_COUNTRY_CODES, validatePhone, phoneDigitHint } from "@/lib/therapistSignupConstants";
import { CERTIFICATE_MAX_BYTES, CERTIFICATE_MIME_TYPES, LICENCE_TYPES, licenceType } from "@/lib/licenceTypes";

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const inputClass = (error) =>
  `w-full rounded-2xl border bg-white/90 px-4 py-3.5 text-[#1e2d2a] shadow-sm shadow-emerald-900/5 outline-none transition placeholder:text-[#5c6e6a]/45 focus:ring-2 ${
    error
      ? "border-red-400 focus:border-red-400 focus:ring-red-200"
      : "border-emerald-900/12 focus:border-emerald-600/40 focus:ring-emerald-500/25"
  }`;

const sectionFade = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export default function TherapistInfo() {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    country: "",
    countryOther: "",
    phoneCode: "+91",
    phoneDigits: "",
    license: "",
    licenseType: "",
    licenseIssuer: "",
    termsAgreed: false,
  });
  const [passwordStrength, setPasswordStrength] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState(false);
  const [therapistName, setTherapistName] = useState("");
  const [certificate, setCertificate] = useState(null);
  const [certWarning, setCertWarning] = useState("");

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("therapistSignupAnswers");
      // This is the last step of the application: without the earlier answers (opened
      // directly, or in a new tab) the sign-up can't succeed, so start the application.
      if (!raw) {
        router.replace("/application");
        return;
      }
      const data = JSON.parse(raw);

      let prefillCode = "+91";
      let prefillDigits = "";
      const fullPhone = data.phoneFull ?? data.phone ?? "";
      if (fullPhone) {
        const match = PHONE_COUNTRY_CODES.find((c) => fullPhone.startsWith(c.code));
        if (match) {
          prefillCode = match.code;
          prefillDigits = fullPhone.slice(match.code.length).replace(/\D/g, "");
        } else {
          prefillDigits = fullPhone.replace(/\D/g, "");
        }
      }

      setUserInfo((prev) => ({
        ...prev,
        email: data.email ?? prev.email,
        license: data.license ?? prev.license,
        phoneCode: prefillCode,
        phoneDigits: prefillDigits,
        country: data.country ?? prev.country,
        countryOther: data.countryOther ?? prev.countryOther,
      }));
      const name = [data.firstName, data.lastName].filter(Boolean).join(" ");
      if (name) setTherapistName(name);
    } catch {
      /* ignore */
    }
  }, [router]);

  const checkPasswordStrength = (password) => {
    const strongRegex = new RegExp(
      "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})"
    );
    if (strongRegex.test(password)) {
      setPasswordStrength("Strong");
    } else if (password.length >= 8) {
      setPasswordStrength("Medium");
    } else if (password.length > 0) {
      setPasswordStrength("Weak");
    } else {
      setPasswordStrength("");
    }
  };

  const handleSubmit = async () => {
    setErrors({});
    const newErrors = {};

    if (!userInfo.email) {
      newErrors.email = "Email is required";
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(userInfo.email)
    ) {
      newErrors.email = "Invalid email format";
    }

    if (!userInfo.password) {
      newErrors.password = "Password is required";
    } else if (userInfo.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (userInfo.password !== userInfo.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!userInfo.country) {
      newErrors.country = "Country is required";
    }
    if (userInfo.country === "Other" && !String(userInfo.countryOther || "").trim()) {
      newErrors.countryOther = "Please specify your country";
    }

    {
      const phoneErr = validatePhone(userInfo.phoneCode, userInfo.phoneDigits);
      if (phoneErr) newErrors.phone = phoneErr;
    }

    const type = licenceType(userInfo.licenseType);
    if (!type) {
      newErrors.licenseType = "Choose your type of licence";
    }
    if (!userInfo.license.trim()) {
      newErrors.license = "This is required";
    }
    if (type?.issuerLabel && !userInfo.licenseIssuer.trim()) {
      newErrors.licenseIssuer = "This is required";
    }
    if (!certificate) {
      newErrors.certificate = "Upload your certificate so we can verify you";
    } else if (!CERTIFICATE_MIME_TYPES.includes(certificate.type)) {
      newErrors.certificate = "Upload a PDF, JPG, PNG or WEBP file";
    } else if (certificate.size > CERTIFICATE_MAX_BYTES) {
      newErrors.certificate = "The file is over 3 MB. Please upload a smaller scan.";
    }

    if (!userInfo.termsAgreed) {
      newErrors.terms = "You must agree to the terms and conditions";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    setApiError("");

    try {
      let questionnaire = {};
      try {
        const raw = sessionStorage.getItem("therapistSignupAnswers");
        if (raw) questionnaire = JSON.parse(raw);
      } catch { /* ignore */ }

      const payload = {
        firstName: questionnaire.firstName || "",
        lastName: questionnaire.lastName || "",
        email: userInfo.email,
        password: userInfo.password,
        phone: `${userInfo.phoneCode}${userInfo.phoneDigits.replace(/\D/g, "")}`,
        country: userInfo.country === "Other" ? userInfo.countryOther : userInfo.country,
        countryOther: userInfo.country === "Other" ? userInfo.countryOther : undefined,
        license: userInfo.license.trim(),
        licenseType: userInfo.licenseType,
        licenseIssuer: type?.issuerLabel ? userInfo.licenseIssuer.trim() : undefined,
        yearsOfExperience: questionnaire.yearsOfExperience ?? undefined,
        therapyTypes: questionnaire.therapyTypes || [],
        specialties: questionnaire.specialties || [],
        clientFocus: questionnaire.clientFocus || [],
        language: questionnaire.language || undefined,
        languageOther: questionnaire.languageOther || undefined,
        availability: Array.isArray(questionnaire.availability)
          ? questionnaire.availability
              .filter((s) => s && typeof s === "object" && s.enabled)
              .map((s) => ({
                day: String(s.day),
                startTime: String(s.startTime),
                endTime: String(s.endTime),
              }))
          : [],
        calendly: questionnaire.calendly || undefined,
        bio: questionnaire.bio || undefined,
        photo: typeof questionnaire.photo === "string" && questionnaire.photo.startsWith("data:image/")
          ? questionnaire.photo
          : undefined,
      };

      const res = await fetch("/api/therapist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setApiError(
          data.error ||
            (res.status === 413 ? "Your photo is too large. Please use a smaller image." : "Something went wrong. Please try again.")
        );
        setSubmitting(false);
        return;
      }

      await signIn("therapist-credentials", {
        email: userInfo.email,
        password: userInfo.password,
        redirect: false,
      });

      // The account exists now; upload the certificate for review.
      try {
        const up = await fetch("/api/therapist/me/certificate", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl: await readAsDataUrl(certificate), fileName: certificate.name }),
        });
        if (!up.ok) {
          const j = await up.json().catch(() => ({}));
          setCertWarning(`${j.error || "Your certificate didn't upload."} You can upload it again from your dashboard.`);
        }
      } catch {
        setCertWarning("Your certificate didn't upload. You can upload it again from your dashboard.");
      }

      sessionStorage.removeItem("therapistSignupAnswers");
      setSuccess(true);
      setSubmitting(false);
    } catch (error) {
      console.error("Error submitting form:", error);
      setApiError("Network error — please check your connection and try again.");
      setSubmitting(false);
    }
  };

  const passwordMismatch =
    userInfo.confirmPassword && userInfo.password !== userInfo.confirmPassword;
  const buttonDisabled = submitting || !userInfo.termsAgreed || passwordMismatch;

  if (success) {
    return (
      <main className="relative flex min-h-screen flex-col overflow-hidden bg-[linear-gradient(165deg,#f7faf8_0%,#f2f7f5_45%,#eef4f8_100%)]">
        <div
          className="pointer-events-none absolute -right-24 top-0 h-[26rem] w-[26rem] rounded-full bg-emerald-200/40 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-16 top-1/3 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-10 left-1/2 h-64 w-64 rounded-full bg-teal-100/50 blur-3xl"
          aria-hidden
        />

        <Header />

        <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md"
          >
            <div className="rounded-3xl border border-emerald-100 bg-white/85 px-8 py-10 text-center shadow-[0_25px_60px_-15px_rgba(30,60,50,0.2)] ring-1 ring-white/70 backdrop-blur-xl sm:px-10 sm:py-12">
              <motion.div
                initial="hidden"
                animate="show"
                transition={{ staggerChildren: 0.12, delayChildren: 0.2 }}
                className="flex flex-col items-center"
              >
                <motion.div
                  variants={sectionFade}
                  transition={{ duration: 0.4 }}
                  className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 shadow-lg shadow-emerald-900/10 ring-[3px] ring-emerald-200/40"
                >
                  <motion.svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-10 w-10 text-emerald-700"
                  >
                    <motion.path
                      d="M5 13l4 4L19 7"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.5, delay: 0.5 }}
                    />
                  </motion.svg>
                </motion.div>

                <motion.h1
                  variants={sectionFade}
                  transition={{ duration: 0.4 }}
                  className={`${display.className} text-2xl font-medium leading-tight text-[#1e2d2a] sm:text-[1.75rem]`}
                >
                  Your account has been created{" "}
                  <span className="inline-block" aria-hidden>
                    🎉
                  </span>
                </motion.h1>

                <motion.p
                  variants={sectionFade}
                  transition={{ duration: 0.4 }}
                  className="mt-3 max-w-xs text-sm leading-relaxed text-[#3d4f4c]/80"
                >
                  {therapistName ? (
                    <>
                      Welcome, <span className="font-medium text-[#1e2d2a]">{therapistName}</span>.
                      You&apos;re all set to start helping people.
                    </>
                  ) : (
                    "You\u2019re all set to start helping people."
                  )}
                </motion.p>

                <motion.div
                  variants={sectionFade}
                  transition={{ duration: 0.4 }}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/50"
                >
                  <span
                    className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"
                    aria-hidden
                  />
                  Application under review
                </motion.div>

                <motion.p
                  variants={sectionFade}
                  transition={{ duration: 0.4 }}
                  className="mt-4 max-w-[280px] text-xs leading-relaxed text-[#5c6e6a]/70"
                >
                  We&apos;ll check your credentials against the official register and email you
                  once you&apos;re approved. In the meantime, set up your booking link in your dashboard.
                </motion.p>
                {certWarning && (
                  <p className="mt-3 max-w-[300px] rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">{certWarning}</p>
                )}

                <motion.div
                  variants={sectionFade}
                  transition={{ duration: 0.4 }}
                  className="mt-8 w-full space-y-3"
                >
                  <button
                    type="button"
                    onClick={() => router.push("/therapist-dashboard")}
                    className="w-full rounded-full bg-gradient-to-r from-emerald-700/95 to-teal-700/90 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:from-emerald-700 hover:to-teal-700 hover:shadow-xl hover:shadow-emerald-900/20"
                  >
                    Go to Dashboard
                  </button>
                  <Link
                    href="/"
                    className="block w-full rounded-full border-2 border-emerald-900/10 bg-white/70 py-3 text-center text-sm font-semibold text-[#3d4f4c] transition hover:border-emerald-700/30 hover:bg-emerald-50/40"
                  >
                    Back to Home
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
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

      <Header />

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-12 lg:py-16">
        <div className="mb-6 text-center sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-900/50">
            Therapist application
          </p>
          <h1
            className={`${display.className} mt-2 text-2xl font-medium leading-[1.2] text-[#1e2d2a] sm:text-3xl`}
          >
            Create your therapist account
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#3d4f4c]/80">
            We&apos;ll use this to verify your profile and set up secure access.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-emerald-900/8 bg-white/80 p-6 shadow-[0_25px_60px_-20px_rgba(30,60,50,0.18)] ring-1 ring-emerald-900/5 backdrop-blur-md sm:p-8">
          <div className="mb-8">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5c6e6a]/90">
              <span>Step 1 of 1</span>
              <span className="rounded-full bg-emerald-100/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-900/75">
                Account
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-emerald-900/10"
              role="progressbar"
              aria-valuenow={100}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500" />
            </div>
          </div>

          <div className="mb-6 rounded-2xl border border-emerald-900/12 bg-emerald-50/90 px-4 py-3 text-sm leading-relaxed text-emerald-950/85">
            We keep your details confidential and use them only for verification
            and account setup.
          </div>

          <Field
            id="email"
            label="Email address"
            type="email"
            value={userInfo.email}
            onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
            error={errors.email}
          />
          <Field
            id="password"
            label="Create password"
            type="password"
            value={userInfo.password}
            onChange={(e) => {
              setUserInfo({ ...userInfo, password: e.target.value });
              checkPasswordStrength(e.target.value);
            }}
            error={errors.password}
            strength={passwordStrength}
          />
          <Field
            id="confirmPassword"
            label="Confirm password"
            type="password"
            value={userInfo.confirmPassword}
            onChange={(e) =>
              setUserInfo({ ...userInfo, confirmPassword: e.target.value })
            }
            error={
              errors.confirmPassword ||
              (passwordMismatch ? "Passwords do not match" : "")
            }
          />

          <div className="mb-6">
            <label
              htmlFor="country"
              className="mb-2 block text-sm font-medium text-[#1e2d2a]"
            >
              Country where you practice
            </label>
            <div className="relative">
              <select
                id="country"
                value={userInfo.country}
                onChange={(e) => {
                  const v = e.target.value;
                  setUserInfo({
                    ...userInfo,
                    country: v,
                    countryOther: v === "Other" ? userInfo.countryOther : "",
                  });
                }}
                className={`${inputClass(errors.country)} appearance-none pr-10`}
              >
                <option value="">Select country</option>
                {COUNTRY_OPTIONS.map((country) => (
                  <option key={country} value={country}>
                    {country}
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
            {errors.country && (
              <p className="mt-1.5 text-xs text-red-500">{errors.country}</p>
            )}
          </div>

          {userInfo.country === "Other" && (
            <div className="mb-6">
              <label
                htmlFor="countryOther"
                className="mb-2 block text-sm font-medium text-[#1e2d2a]"
              >
                Specify country
              </label>
              <input
                id="countryOther"
                type="text"
                value={userInfo.countryOther}
                onChange={(e) =>
                  setUserInfo({ ...userInfo, countryOther: e.target.value })
                }
                className={inputClass(errors.countryOther)}
                placeholder="Your country"
              />
              {errors.countryOther && (
                <p className="mt-1.5 text-xs text-red-500">
                  {errors.countryOther}
                </p>
              )}
            </div>
          )}

          <div className="mb-6">
            <label htmlFor="phone" className="mb-2 block text-sm font-medium text-[#1e2d2a]">
              Mobile phone
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative shrink-0 sm:w-44">
                <select
                  id="phoneCode"
                  value={userInfo.phoneCode}
                  onChange={(e) =>
                    setUserInfo({ ...userInfo, phoneCode: e.target.value })
                  }
                  className={`${inputClass(false)} appearance-none pr-10 text-sm`}
                >
                  {PHONE_COUNTRY_CODES.map((c) => (
                    <option key={c.label} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-emerald-800/50" aria-hidden>▾</span>
              </div>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={userInfo.phoneDigits}
                onChange={(e) =>
                  setUserInfo({ ...userInfo, phoneDigits: e.target.value.replace(/\D/g, "") })
                }
                className={inputClass(errors.phone)}
                placeholder={`Phone number (${phoneDigitHint(userInfo.phoneCode)})`}
              />
            </div>
            {errors.phone && (
              <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>
            )}
            {!errors.phone && (
              <p className="mt-1.5 text-[11px] text-[#5c6e6a]/45">
                Expected: {phoneDigitHint(userInfo.phoneCode)} (without country code)
              </p>
            )}
          </div>
          <div className="mb-6">
            <label htmlFor="licenseType" className="mb-2 block text-sm font-medium text-[#1e2d2a]">
              Your professional qualification
            </label>
            <div className="relative">
              <select
                id="licenseType"
                value={userInfo.licenseType}
                onChange={(e) => setUserInfo({ ...userInfo, licenseType: e.target.value })}
                className={`${inputClass(errors.licenseType)} appearance-none pr-10`}
              >
                <option value="">Select…</option>
                {LICENCE_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-emerald-800/50" aria-hidden>▾</span>
            </div>
            {errors.licenseType && <p className="mt-1.5 text-xs text-red-500">{errors.licenseType}</p>}
          </div>

          {licenceType(userInfo.licenseType) && (
            <>
              <Field
                id="license"
                label={licenceType(userInfo.licenseType).numberLabel}
                type="text"
                value={userInfo.license}
                onChange={(e) => setUserInfo({ ...userInfo, license: e.target.value })}
                error={errors.license}
              />
              {licenceType(userInfo.licenseType).issuerLabel && (
                <Field
                  id="licenseIssuer"
                  label={licenceType(userInfo.licenseType).issuerLabel}
                  type="text"
                  value={userInfo.licenseIssuer}
                  onChange={(e) => setUserInfo({ ...userInfo, licenseIssuer: e.target.value })}
                  error={errors.licenseIssuer}
                />
              )}
              <div className="mb-6">
                <label htmlFor="certificate" className="mb-2 block text-sm font-medium text-[#1e2d2a]">
                  Upload {licenceType(userInfo.licenseType).certificateHint.charAt(0).toLowerCase() + licenceType(userInfo.licenseType).certificateHint.slice(1)}
                </label>
                <input
                  id="certificate"
                  type="file"
                  accept={CERTIFICATE_MIME_TYPES.join(",")}
                  onChange={(e) => setCertificate(e.target.files?.[0] || null)}
                  className="file-input file-input-bordered w-full rounded-2xl"
                />
                {errors.certificate ? (
                  <p className="mt-1.5 text-xs text-red-500">{errors.certificate}</p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-[#5c6e6a]/60">
                    PDF or photo, up to 3 MB. Only the Reliefy team sees it — we check it against the official register before your profile goes live.
                  </p>
                )}
              </div>
            </>
          )}

          <div className="mb-6 flex items-start gap-3">
            <input
              type="checkbox"
              id="terms"
              checked={userInfo.termsAgreed}
              onChange={(e) =>
                setUserInfo({ ...userInfo, termsAgreed: e.target.checked })
              }
              className="mt-1 h-4 w-4 shrink-0 rounded border-emerald-900/25 text-emerald-700 focus:ring-emerald-500/40"
            />
            <label htmlFor="terms" className="text-sm text-[#3d4f4c]/90">
              I agree to the{" "}
              <Link href="/tos" className="font-medium text-emerald-800 underline-offset-2 hover:underline">
                terms and conditions
              </Link>
              .
            </label>
          </div>
          {errors.terms && (
            <p className="mb-4 text-xs text-red-500">{errors.terms}</p>
          )}

          {apiError && (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700">
              {apiError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={buttonDisabled}
            className={`w-full rounded-full py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition ${
              buttonDisabled
                ? "cursor-not-allowed bg-[#5c6e6a]/35"
                : "bg-gradient-to-r from-emerald-700/95 to-teal-700/90 hover:from-emerald-700 hover:to-teal-700"
            }`}
          >
            {submitting ? (
              <span className="inline-flex items-center justify-center gap-2">
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  aria-hidden
                />
                Creating account…
              </span>
            ) : (
              "Create Account"
            )}
          </button>

          <p className="mt-5 text-center text-sm text-[#5c6e6a]/80">
            Already have an account?{" "}
            <Link
              href="/therapist-signin"
              className="font-medium text-emerald-700 underline-offset-2 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <Footer />
    </main>
  );
}

function Field({ id, label, type, value, onChange, error, strength }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && visible ? "text" : type;

  return (
    <div className="relative mb-6">
      <label
        htmlFor={id}
        className={`mb-2 block text-sm font-medium text-[#1e2d2a] ${
          error ? "text-red-600" : ""
        }`}
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          className={`${inputClass(error)} ${isPassword ? "pr-20" : ""}`}
          autoComplete={type === "email" ? "email" : isPassword ? "new-password" : "tel"}
        />
        {isPassword && (
          <div className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-2">
            {strength && (
              <span className="text-xs text-[#5c6e6a]">{strength}</span>
            )}
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              className="text-[#5c6e6a]/70 transition hover:text-[#1e2d2a]"
              aria-label={visible ? "Hide password" : "Show password"}
            >
              {visible ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M14.12 14.12A3 3 0 1 1 9.88 9.88" />
                  <path d="M1 1l22 22" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}
