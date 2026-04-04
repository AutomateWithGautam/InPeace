"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { COUNTRY_OPTIONS } from "@/lib/therapistSignupConstants";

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

export default function TherapistInfo() {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    country: "",
    countryOther: "",
    phone: "",
    license: "",
    termsAgreed: false,
  });
  const [passwordStrength, setPasswordStrength] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("therapistSignupAnswers");
      if (!raw) return;
      const data = JSON.parse(raw);
      setUserInfo((prev) => ({
        ...prev,
        email: data.email ?? prev.email,
        license: data.license ?? prev.license,
        phone: data.phoneFull ?? data.phone ?? prev.phone,
        country: data.country ?? prev.country,
        countryOther: data.countryOther ?? prev.countryOther,
      }));
    } catch {
      /* ignore */
    }
  }, []);

  const checkPasswordStrength = (password) => {
    const strongRegex = new RegExp(
      "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})"
    );
    if (strongRegex.test(password)) {
      setPasswordStrength("Strong");
    } else if (password.length >= 6) {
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
    } else if (userInfo.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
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

    if (!userInfo.phone) {
      newErrors.phone = "Phone is required";
    } else {
      const digitsOnly = userInfo.phone.replace(/\D/g, "");
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        newErrors.phone = "Enter a valid phone number (7–15 digits)";
      }
    }

    if (!userInfo.license) {
      newErrors.license = "License is required";
    }

    if (!userInfo.termsAgreed) {
      newErrors.terms = "You must agree to the terms and conditions";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        router.push("/payment");
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    }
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
            error={errors.confirmPassword}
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

          <Field
            id="phone"
            label="Mobile phone"
            type="tel"
            value={userInfo.phone}
            onChange={(e) =>
              setUserInfo({ ...userInfo, phone: e.target.value })
            }
            error={errors.phone}
          />
          <Field
            id="license"
            label="Professional license number"
            type="text"
            value={userInfo.license}
            onChange={(e) =>
              setUserInfo({ ...userInfo, license: e.target.value })
            }
            error={errors.license}
          />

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
                terms of service
              </Link>
              .
            </label>
          </div>
          {errors.terms && (
            <p className="mb-4 text-xs text-red-500">{errors.terms}</p>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-full bg-gradient-to-r from-emerald-700/95 to-teal-700/90 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:from-emerald-700 hover:to-teal-700"
          >
            Continue to payment
          </button>
        </div>
      </div>

      <Footer />
    </main>
  );
}

function Field({ id, label, type, value, onChange, error, strength }) {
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
          type={type}
          value={value}
          onChange={onChange}
          className={inputClass(error)}
          autoComplete={type === "email" ? "email" : type === "password" ? "new-password" : "tel"}
        />
        {strength && type === "password" && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#5c6e6a]">
            {strength}
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}
