"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Image from "next/image";
import config from "@/config";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import AuthScene from "@/components/AuthScene";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const inputClass = (hasError) =>
  `w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-[#1e2d2a] outline-none transition-all duration-200 placeholder:text-[#5c6e6a]/40 ${
    hasError
      ? "border-red-300 focus:border-red-400 focus:ring-[3px] focus:ring-red-400/15"
      : "border-[#d5ddd8] focus:border-emerald-500/50 focus:ring-[3px] focus:ring-emerald-500/12 hover:border-[#c5cec8]"
  }`;

export default function TherapistSignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(false);

  // Google sign-in sends therapists back with ?error=… when it can't sign them in.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (code === "NoTherapistAccount") {
      setError("There's no therapist account with that Google email. Sign in with your password, or apply to join first.");
    } else if (code === "GoogleEmailUnverified") {
      setError("Your Google account's email isn't verified. Please sign in with your password.");
    } else if (code) {
      setError("Google sign-in didn't work. Please try again or use your password.");
    }
  }, []);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const res = await signIn("therapist-credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(
          res.error === "TooManyAttempts"
            ? "Too many sign-in attempts. Please wait 15 minutes, or reset your password."
            : "Invalid email or password. Please try again."
        );
        setLoading(false);
        return;
      }

      router.push("/therapist-dashboard");
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-[#fafbfa] lg:flex-row">
      {/* ─── Phones and tablets: a short strip of the scene above the form ─── */}
      <div className="relative h-40 shrink-0 overflow-hidden bg-[#1d382f] lg:hidden">
        <AuthScene />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10211b]/40 to-transparent" aria-hidden />
        <Link href="/" className="relative z-10 m-4 inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-medium text-white backdrop-blur-md ring-1 ring-white/20">
          <Image src="/logo.svg" alt="" width={22} height={22} className="h-[22px] w-[22px] rounded bg-white p-0.5" />
          {config.appName}
        </Link>
      </div>

      {/* ─── Left panel — Image ─── */}
      <div className="relative hidden w-1/2 shrink-0 lg:block">
        {/* Our own illustrated scene, darkened at the bottom so the quote stays readable. */}
        <div className="absolute inset-0 overflow-hidden bg-[#1d382f]" aria-hidden>
          <AuthScene />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10211b]/80 via-transparent to-[#10211b]/20" />
        </div>

        <div className="relative z-10 flex h-full flex-col justify-between p-10 lg:p-12">
          {/* Logo + back to home */}
          <Link
            href="/"
            className="group inline-flex max-w-fit items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 pr-4 backdrop-blur-md ring-1 ring-white/15 transition-all hover:bg-white/20 hover:ring-white/25"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white shadow-[0_2px_8px_rgba(0,0,0,0.12)] ring-1 ring-black/8">
              <Image
                src="/logo.svg"
                alt=""
                className="h-7 w-7"
                width={28}
                height={28}
                aria-hidden
              />
            </span>
            <span className="text-[14px] font-medium text-white/90 transition-colors group-hover:text-white">
              <span aria-hidden className="mr-1 inline-block transition-transform duration-200 group-hover:-translate-x-0.5">
                ←
              </span>
              Back to home
            </span>
          </Link>

          {/* Quote */}
          <motion.blockquote
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="max-w-md"
          >
            <p className={`${display.className} text-xl font-medium leading-relaxed text-white/90 sm:text-[1.4rem]`}>
              &ldquo;The greatest healing therapy is friendship and love.&rdquo;
            </p>
            <footer className="mt-4 flex items-center gap-3">
              <div className="h-px w-8 bg-white/25" />
              <cite className="text-[13px] font-medium not-italic text-white/50">
                Hubert H. Humphrey
              </cite>
            </footer>
          </motion.blockquote>
        </div>
      </div>

      {/* ─── Right panel — Form ─── */}
      <div className="relative z-10 -mt-10 flex min-w-0 w-full flex-1 items-start justify-center px-5 pb-12 sm:px-8 lg:mt-0 lg:w-1/2 lg:flex-none lg:items-center lg:px-10 lg:py-0">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[24rem] rounded-2xl border border-[#1a2b28]/[0.1] bg-white p-8 shadow-[0_4px_6px_-1px_rgba(26,43,40,0.04),0_12px_40px_-8px_rgba(26,43,40,0.12),0_0_0_1px_rgba(26,43,40,0.03)] sm:p-9"
        >
          <div className="mb-8">
            <h1 className={`${display.className} text-[1.65rem] font-bold leading-[1.15] tracking-tight text-[#1a2b28]`}>
              Welcome back
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#5c6e6a]">
              Sign in to manage sessions and connect with members.
            </p>
          </div>

          <GoogleSignInButton
            provider="therapist-google"
            callbackUrl="/therapist-dashboard"
            divider="or use your password"
          />

          <form onSubmit={handleSignIn} className="space-y-5">
            <div>
              <label htmlFor="signin-email" className="mb-1.5 block text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#5c6e6a]/70">
                Email
              </label>
              <input
                id="signin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass(false)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="signin-password" className="mb-1.5 block text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#5c6e6a]/70">
                Password
              </label>
              <div className="relative">
                <input
                  id="signin-password"
                  type={visible ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass(false)} pr-12`}
                  placeholder="Your password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setVisible((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#5c6e6a]/40 transition-colors duration-200 hover:bg-[#f0f3f1] hover:text-[#1a2b28]"
                  aria-label={visible ? "Hide password" : "Show password"}
                >
                  {visible ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M14.12 14.12A3 3 0 1 1 9.88 9.88" />
                      <path d="M1 1l22 22" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Remember me + Forgot password */}
            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#d0d8d3] text-emerald-600 focus:ring-emerald-500/30"
                />
                <span className="text-[12.5px] text-[#5c6e6a]">Remember me</span>
              </label>
              <Link
                href="/forgot-password"
                className="text-[12.5px] font-medium text-[#1a2b28]/70 transition-colors hover:text-[#1a2b28]"
              >
                Forgot password?
              </Link>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 rounded-xl border border-red-200/60 bg-red-50 px-4 py-3"
              >
                <svg className="mt-0.5 h-4 w-4 shrink-0 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                <p className="text-[13px] leading-snug text-red-700">{error}</p>
              </motion.div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={!loading ? { scale: 1.015 } : {}}
              whileTap={!loading ? { scale: 0.985 } : {}}
              className={`group relative mt-2 w-full overflow-hidden rounded-xl py-4 text-[14px] font-bold tracking-[0.03em] text-white transition-all duration-300 ${
                loading
                  ? "cursor-not-allowed bg-[#5c6e6a]/25"
                  : "bg-gradient-to-b from-[#243834] to-[#1a2b28] shadow-[0_4px_14px_-2px_rgba(26,43,40,0.45),0_2px_6px_rgba(26,43,40,0.2)] ring-1 ring-white/15 hover:from-[#2d4540] hover:to-[#1f3330] hover:shadow-[0_8px_28px_-4px_rgba(26,43,40,0.45)]"
              }`}
            >
              <span className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent translate-x-[-110%] transition-transform duration-[600ms] ease-out group-hover:translate-x-[110%] ${loading ? "hidden" : ""}`} />
              {loading ? (
                <span className="relative inline-flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" aria-hidden />
                  Signing in…
                </span>
              ) : (
                <span className="relative inline-flex items-center justify-center gap-2">
                  Sign In
                  <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                </span>
              )}
            </motion.button>
          </form>

          <p className="mt-7 text-center text-[13px] text-[#5c6e6a]">
            Don&apos;t have an account?{" "}
            <Link href="/application" className="font-semibold text-[#1a2b28] underline-offset-2 hover:underline">
              Create one
            </Link>
          </p>
          <p className="mt-2 text-center text-[13px] text-[#5c6e6a]">
            Looking for your member space?{" "}
            <Link href="/signin" className="font-semibold text-[#1a2b28] underline-offset-2 hover:underline">
              Member sign-in
            </Link>
          </p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 flex items-center justify-center gap-4 border-t border-[#1a2b28]/[0.08] pt-6"
          >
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
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
