"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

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

export default function TherapistSignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
        setError("Invalid email or password. Please try again.");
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
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-900/50">
              Welcome back
            </p>
            <h1
              className={`${display.className} mt-2 text-2xl font-medium leading-[1.2] text-[#1e2d2a] sm:text-3xl`}
            >
              Therapist sign in
            </h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#3d4f4c]/80">
              Sign in to your account to manage sessions and connect with clients.
            </p>
          </div>

          <form
            onSubmit={handleSignIn}
            className="rounded-3xl border border-emerald-100 bg-white/85 p-7 shadow-[0_25px_60px_-15px_rgba(30,60,50,0.2)] ring-1 ring-white/70 backdrop-blur-xl sm:p-8"
          >
            <div className="mb-5">
              <label
                htmlFor="signin-email"
                className="mb-2 block text-sm font-medium text-[#1e2d2a]"
              >
                Email address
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

            <div className="mb-6">
              <label
                htmlFor="signin-password"
                className="mb-2 block text-sm font-medium text-[#1e2d2a]"
              >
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
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5c6e6a]/70 transition hover:text-[#1e2d2a]"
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
            </div>

            {error && (
              <div className="mb-5 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full rounded-full py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition ${
                loading
                  ? "cursor-not-allowed bg-[#5c6e6a]/35"
                  : "bg-gradient-to-r from-emerald-700/95 to-teal-700/90 hover:from-emerald-700 hover:to-teal-700"
              }`}
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    aria-hidden
                  />
                  Signing in…
                </span>
              ) : (
                "Sign In"
              )}
            </button>

            <p className="mt-5 text-center text-sm text-[#5c6e6a]/80">
              Don&apos;t have an account?{" "}
              <Link
                href="/application"
                className="font-medium text-emerald-700 underline-offset-2 hover:underline"
              >
                Create one
              </Link>
            </p>
          </form>
        </motion.div>
      </div>

      <Footer />
    </main>
  );
}
