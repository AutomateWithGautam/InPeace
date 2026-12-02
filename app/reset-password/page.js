"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Header from "@/components/Header";

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const MIN = 8;

const inputClass =
  "w-full rounded-xl border border-[#e4e9e6] bg-white px-4 py-3.5 text-sm text-[#1e2d2a] outline-none transition-all duration-200 placeholder:text-[#5c6e6a]/40 focus:border-emerald-500/50 focus:ring-[3px] focus:ring-emerald-500/12 hover:border-[#d0d8d3]";

function ResetForm() {
  const token = useSearchParams().get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < MIN) return setError(`Use at least ${MIN} characters.`);
    if (password !== confirm) return setError("The two passwords don't match.");
    setLoading(true);
    try {
      const res = await fetch("/api/therapist/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="rounded-2xl border border-[#e4e9e6] bg-white p-8 text-center shadow-[0_4px_24px_-4px_rgba(26,43,40,0.06)]">
        <h1 className={`${display.className} text-xl font-bold text-[#1a2b28]`}>This link isn&apos;t complete</h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#5c6e6a]">Open the link from your email again, or request a new one.</p>
        <Link href="/forgot-password" className="mt-6 inline-block text-[13px] font-semibold text-[#1a2b28] underline-offset-2 hover:underline">
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-[#e4e9e6] bg-white p-8 text-center shadow-[0_4px_24px_-4px_rgba(26,43,40,0.06)]">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
          <svg className="h-7 w-7 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h1 className={`${display.className} text-xl font-bold text-[#1a2b28]`}>Password updated</h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#5c6e6a]">You can now sign in with your new password.</p>
        <Link href="/therapist-signin" className="mt-6 inline-flex rounded-xl bg-[#1a2b28] px-6 py-3 text-[13px] font-bold text-white hover:bg-[#243834]">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8 text-center">
        <h1 className={`${display.className} text-[1.65rem] font-bold leading-[1.15] tracking-tight text-[#1a2b28]`}>Choose a new password</h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#5c6e6a]">At least {MIN} characters. You&apos;ll use it to sign in to your therapist dashboard.</p>
      </div>
      <form onSubmit={submit} className="rounded-2xl border border-[#e4e9e6] bg-white p-7 shadow-[0_4px_24px_-4px_rgba(26,43,40,0.06)] sm:p-8">
        <label htmlFor="new-password" className="mb-1.5 block text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#5c6e6a]/70">
          New password
        </label>
        <input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        <label htmlFor="confirm-password" className="mb-1.5 mt-5 block text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#5c6e6a]/70">
          Confirm new password
        </label>
        <input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
        {error && (
          <p className="mt-5 rounded-xl border border-red-200/60 bg-red-50 px-4 py-3 text-[13px] text-red-700" role="alert">
            {error}{" "}
            {/expired|isn't valid/.test(error) && (
              <Link href="/forgot-password" className="font-semibold underline">
                Request a new link
              </Link>
            )}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-[#1a2b28] py-3.5 text-[13px] font-bold tracking-[0.02em] text-white transition hover:bg-[#243834] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Saving…" : "Save new password"}
        </button>
      </form>
    </>
  );
}

export default function ResetPassword() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8faf9]">
      <Header />
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-16 sm:py-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-[24rem]">
          <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-white" />}>
            <ResetForm />
          </Suspense>
        </motion.div>
      </div>
    </main>
  );
}
