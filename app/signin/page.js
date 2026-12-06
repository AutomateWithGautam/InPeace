"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { Fraunces } from "next/font/google";
import config from "@/config";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import AuthScene from "@/components/AuthScene";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

// NextAuth sends people back here with ?error=<code> when a link fails.
const ERROR_MESSAGES = {
  Verification: "That sign-in link has expired or was already used. Enter your email for a fresh one.",
  EmailSignin: "We couldn't send the email. Check the address, or if you've asked for several links, wait an hour and try again.",
  GoogleEmailUnverified: "Your Google account's email isn't verified. Use the email link instead.",
  OAuthAccountNotLinked: "This email is already linked to another sign-in method. Use the email link instead.",
  OAuthSignin: "Google sign-in didn't start. Please try again, or use the email link.",
  OAuthCallback: "Google sign-in didn't finish. Please try again, or use the email link.",
  AccessDenied: "Sign-in was cancelled.",
  default: "Something went wrong signing you in. Please try again.",
};

// Only allow same-site paths so ?callbackUrl can't bounce people to another site.
function safeCallback(raw) {
  if (!raw) return config.auth.callbackUrl;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return config.auth.callbackUrl;
    return url.pathname + url.search;
  } catch {
    return config.auth.callbackUrl;
  }
}

function SignInContent() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    errorCode ? ERROR_MESSAGES[errorCode] || ERROR_MESSAGES.default : ""
  );

  const send = async (e) => {
    e?.preventDefault();
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await signIn("email", {
        email: address,
        callbackUrl: safeCallback(searchParams.get("callbackUrl")),
        redirect: false,
      });
      if (res?.error) throw new Error(res.error);
      setSentTo(address);
    } catch {
      setError(ERROR_MESSAGES.EmailSignin);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[100dvh] flex-col bg-[#f6f9f7] lg:flex-row">
      {/* ─── The scene: a short strip on phones, the left half on large screens ─── */}
      <aside className="relative h-44 shrink-0 overflow-hidden bg-[#1d382f] lg:h-auto lg:w-[46%]">
        <AuthScene />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10211b]/45 via-transparent to-transparent lg:bg-gradient-to-t lg:from-[#10211b]/85 lg:via-[#10211b]/10 lg:to-[#10211b]/25" aria-hidden />
        <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-6 lg:p-12">
          <Link href="/" className="inline-flex max-w-fit items-center gap-2 rounded-xl bg-white/15 px-3 py-2 backdrop-blur-md ring-1 ring-white/20 transition hover:bg-white/25" title={`${config.appName} home`}>
            <Image src="/logo.svg" alt="" width={24} height={24} className="h-6 w-6 rounded bg-white p-0.5" />
            <span className={`${display.className} text-lg font-semibold text-white`}>{config.appName}</span>
          </Link>
          <div className="hidden max-w-md lg:block">
            <p className={`${display.className} text-[1.9rem] leading-snug text-white`}>
              A gentler way to feel supported, at your pace.
            </p>
            <ul className="mt-6 space-y-3 text-[15px] text-white/85">
              {[
                "Private 40-minute sessions on Google Meet",
                "Therapists whose licence we check",
                "A moderated community where you can use a nickname",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25" aria-hidden>
                    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <div className="relative z-10 -mt-10 flex flex-1 items-start justify-center px-4 pb-16 lg:mt-0 lg:items-center lg:px-10">
        <div className="w-full max-w-[26rem] rounded-3xl border border-emerald-900/[0.06] bg-white p-7 shadow-[0_12px_40px_-12px_rgba(26,43,40,0.15)] sm:p-9">
          {sentTo ? (
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl" aria-hidden>
                ✉️
              </div>
              <h1 className={`${display.className} mt-5 text-2xl text-[#1e2d2a]`}>Check your inbox</h1>
              <p className="mt-2 text-sm leading-relaxed text-[#5c6e6a]">
                We sent a sign-in link to <strong className="text-[#1e2d2a]">{sentTo}</strong>. Tap it on this device to
                open your space. It may take a minute, so check spam too.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <button
                  onClick={send}
                  disabled={loading}
                  className="rounded-full px-4 py-2.5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-700/25 hover:bg-emerald-50 disabled:opacity-60"
                >
                  {loading ? "Sending…" : "Send it again"}
                </button>
                <button
                  onClick={() => { setSentTo(""); setError(""); }}
                  className="rounded-full px-4 py-2 text-sm text-[#5c6e6a] hover:bg-emerald-50"
                >
                  Use a different email
                </button>
              </div>
              {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
            </div>
          ) : (
            <>
              <h1 className={`${display.className} text-[1.75rem] leading-tight text-[#1e2d2a]`}>Sign in to {config.appName}</h1>
              <p className="mt-2 text-sm leading-relaxed text-[#5c6e6a]">
                Continue with Google, or we&apos;ll email you a sign-in link. No password needed. If you&apos;ve booked a plan, use the same email.
              </p>

              <div className="mt-7">
                <GoogleSignInButton callbackUrl={safeCallback(searchParams.get("callbackUrl"))} divider="or use your email" />
              </div>

              <form onSubmit={send} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#3d4f4c]">Email</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(error)}
                    className={`w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-[#1e2d2a] outline-none transition placeholder:text-[#5c6e6a]/40 focus:ring-[3px] ${
                      error
                        ? "border-red-300 focus:border-red-400 focus:ring-red-400/15"
                        : "border-[#d5ddd8] hover:border-[#c5cec8] focus:border-emerald-500/50 focus:ring-emerald-500/10"
                    }`}
                  />
                </div>
                {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  {loading ? "Sending link…" : "Email me a sign-in link"}
                </button>
              </form>

              <p className="mt-5 text-center text-xs leading-relaxed text-[#5c6e6a]">
                New to {config.appName}?{" "}
                <Link href="/#pricing" className="font-semibold text-emerald-800 underline-offset-2 hover:underline">
                  Find the right plan
                </Link>{" "}
                and your account is created when you book.
              </p>

              <div className="mt-7 border-t border-emerald-900/[0.06] pt-5 text-center text-sm text-[#5c6e6a]">
                Are you a therapist?{" "}
                <Link href="/therapist-signin" className="font-semibold text-[#1e2d2a] underline-offset-2 hover:underline">
                  Sign in here
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<main className="min-h-[100dvh] bg-[#f6f9f7]" />}>
      <SignInContent />
    </Suspense>
  );
}
