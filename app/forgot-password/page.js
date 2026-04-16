"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import config from "@/config";
import Header from "@/components/Header";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/therapist/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      setSent(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#e4e9e6] bg-white px-4 py-3.5 text-sm text-[#1e2d2a] outline-none transition-all duration-200 placeholder:text-[#5c6e6a]/40 focus:border-emerald-500/50 focus:ring-[3px] focus:ring-emerald-500/12 hover:border-[#d0d8d3]";

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8faf9]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-emerald-100/40 via-teal-50/20 to-transparent blur-[100px]" />
        <div className="absolute -left-32 bottom-20 h-[400px] w-[400px] rounded-full bg-gradient-to-tr from-indigo-100/25 via-blue-50/15 to-transparent blur-[100px]" />
      </div>

      <Header />

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[24rem]"
        >
          {sent ? (
            <div className="rounded-2xl border border-[#e4e9e6] bg-white p-8 text-center shadow-[0_4px_24px_-4px_rgba(26,43,40,0.06)]">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
                <svg className="h-7 w-7 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h1 className={`${display.className} text-xl font-bold tracking-tight text-[#1a2b28]`}>
                Check your email
              </h1>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#5c6e6a]">
                If an account exists for <span className="font-medium text-[#1a2b28]">{email}</span>, we&apos;ve sent password reset instructions to your inbox.
              </p>
              <Link
                href="/therapist-signin"
                className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-[#1a2b28] transition-colors hover:text-emerald-700"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8 text-center">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1a2b28]">
                  <svg className="h-6 w-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <h1 className={`${display.className} text-[1.65rem] font-bold leading-[1.15] tracking-tight text-[#1a2b28]`}>
                  Forgot your password?
                </h1>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#5c6e6a]">
                  Enter your email and we&apos;ll send you instructions to reset it.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-[#e4e9e6] bg-white p-7 shadow-[0_4px_24px_-4px_rgba(26,43,40,0.06)] sm:p-8"
              >
                <div className="mb-6">
                  <label htmlFor="reset-email" className="mb-1.5 block text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#5c6e6a]/70">
                    Email address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200/60 bg-red-50 px-4 py-3"
                  >
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    <p className="text-[13px] leading-snug text-red-700">{error}</p>
                  </motion.div>
                )}

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={!loading ? { scale: 1.01 } : {}}
                  whileTap={!loading ? { scale: 0.985 } : {}}
                  className={`group relative w-full overflow-hidden rounded-xl py-3.5 text-[13px] font-bold tracking-[0.02em] text-white transition-all duration-300 ${
                    loading
                      ? "cursor-not-allowed bg-[#5c6e6a]/25"
                      : "bg-[#1a2b28] shadow-[0_2px_10px_rgba(26,43,40,0.12)] hover:bg-[#243834] hover:shadow-[0_8px_24px_rgba(26,43,40,0.18)]"
                  }`}
                >
                  <span className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent translate-x-[-110%] transition-transform duration-[600ms] ease-out group-hover:translate-x-[110%] ${loading ? "hidden" : ""}`} />
                  {loading ? (
                    <span className="relative inline-flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" aria-hidden />
                      Sending…
                    </span>
                  ) : (
                    <span className="relative">Send reset link</span>
                  )}
                </motion.button>

                <p className="mt-5 text-center text-[13px] text-[#5c6e6a]">
                  Remember your password?{" "}
                  <Link href="/therapist-signin" className="font-semibold text-[#1a2b28] underline-offset-2 hover:underline">
                    Sign in
                  </Link>
                </p>
              </form>
            </>
          )}
        </motion.div>
      </div>
    </main>
  );
}
