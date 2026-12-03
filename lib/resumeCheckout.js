"use client";

// When a guest's email already belongs to a member, they sign in by magic link, which
// opens in a new tab (with empty sessionStorage). The checkout choices are parked in
// localStorage for an hour and restored there, so they land back where they were.
const KEY = "resumeCheckout";
const FIELDS = ["selectedPriceId", "questionnaireAnswers", "phoneCode", "selectedTherapistId"];
const MAX_AGE_MS = 60 * 60 * 1000;

export function saveCheckoutForSignIn() {
  try {
    const data = Object.fromEntries(FIELDS.map((k) => [k, sessionStorage.getItem(k)]).filter(([, v]) => v != null));
    localStorage.setItem(KEY, JSON.stringify({ data, savedAt: Date.now() }));
  } catch {
    /* storage blocked: they'll pick again after signing in */
  }
}

/** Restores parked checkout choices into sessionStorage (once). Call before reading them. Returns true if it did. */
export function restoreCheckout() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    localStorage.removeItem(KEY);
    const { data, savedAt } = JSON.parse(raw);
    if (!data || Date.now() - savedAt > MAX_AGE_MS) return false;
    for (const [k, v] of Object.entries(data)) if (!sessionStorage.getItem(k)) sessionStorage.setItem(k, v);
    return true;
  } catch {
    return false;
  }
}
