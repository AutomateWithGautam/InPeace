"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { saveCheckoutForSignIn } from "@/lib/resumeCheckout";

// Shown when a guest checks out with an email that already has a Reliefy account.
// Emails them a sign-in link that brings them back to `returnTo` with their choices kept.
export default function SignInToContinue({ email, message, returnTo }) {
  const [state, setState] = useState("idle"); // idle | sending | sent | error

  const send = async () => {
    setState("sending");
    saveCheckoutForSignIn();
    try {
      const res = await signIn("email", { email, redirect: false, callbackUrl: returnTo });
      setState(res?.error ? "error" : "sent");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-4 py-4 text-left" role="status">
      {state === "sent" ? (
        <p className="text-[13.5px] leading-snug text-[#1e2d2a]">
          We&apos;ve emailed a sign-in link to <span className="font-semibold">{email}</span>. Open it and you&apos;ll
          come straight back here with your choices saved.
        </p>
      ) : (
        <>
          <p className="text-[13.5px] leading-snug text-[#1e2d2a]">{message}</p>
          <button
            type="button"
            onClick={send}
            disabled={state === "sending" || !email}
            className="mt-3 w-full rounded-full bg-[#24382e] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2f4a3c] disabled:opacity-60"
          >
            {state === "sending" ? "Sending…" : "Email me a sign-in link"}
          </button>
          {state === "error" && (
            <p className="mt-2 text-[12.5px] text-red-700">We couldn&apos;t send the link. Please try again.</p>
          )}
        </>
      )}
    </div>
  );
}
