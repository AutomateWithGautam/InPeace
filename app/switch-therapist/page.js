"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { display } from "@/components/dashboard/ui";
import { SWITCH_REASONS, SWITCH_NOTE_MAX } from "@/lib/therapistSwitch";

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
};

function Avatar({ t, size = "h-14 w-14" }) {
  if (t.photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={t.photo} alt="" className={`${size} shrink-0 rounded-2xl object-cover`} />;
  }
  return (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-2xl bg-[#e7efe0] text-lg font-semibold text-[#24382e]`}>
      {(t.firstName || "?").charAt(0)}
    </span>
  );
}

function Shell({ children }) {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#f6f4ee] px-5 pb-24 pt-28 sm:px-8">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
      <Footer />
    </>
  );
}

function Notice({ title, children, actions }) {
  return (
    <motion.div {...fadeUp} className="mx-auto max-w-xl rounded-[28px] bg-white p-8 text-center shadow-[0_8px_24px_-12px_rgba(31,45,39,0.12)]">
      <h1 className={`${display.className} text-2xl text-[#1f2d27]`}>{title}</h1>
      <div className="mt-3 text-[15px] leading-relaxed text-[#5f6f68]">{children}</div>
      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">{actions}</div>
    </motion.div>
  );
}

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-[#24382e] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1a2a22] disabled:cursor-not-allowed disabled:opacity-50";
const ghostBtn = "inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-[#24382e] ring-1 ring-[#24382e]/15 transition hover:bg-white";

export default function SwitchTherapistPage() {
  const router = useRouter();
  const [state, setState] = useState(null); // GET /api/me/switch-therapist
  const [therapists, setTherapists] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [chosen, setChosen] = useState(null);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/me/switch-therapist", { cache: "no-store" });
        if (res.status === 401) {
          router.replace(`/signin?callbackUrl=${encodeURIComponent("/switch-therapist")}`);
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        if (cancelled) return;
        setState(data);
        if (data.eligible && !data.upcoming) {
          const list = await fetch("/api/therapists").then((r) => (r.ok ? r.json() : []));
          if (!cancelled) setTherapists(Array.isArray(list) ? list : []);
        }
      } catch (e) {
        if (!cancelled) setLoadError(e.message || "Couldn't load your plan. Please refresh.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const others = useMemo(
    () => (therapists || []).filter((t) => String(t._id || t.id) !== state?.current?.id),
    [therapists, state]
  );

  const confirm = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/me/switch-therapist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ therapistId: chosen._id || chosen.id, reason, note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "We couldn't switch your therapist. Please try again.");
      setDone(data.therapistName || `${chosen.firstName} ${chosen.lastName}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <Shell>
        <Notice title="Something went wrong" actions={<Link href="/dashboard" className={primaryBtn}>Back to your dashboard</Link>}>
          {loadError}
        </Notice>
      </Shell>
    );
  }

  if (!state || (state.eligible && !state.upcoming && !therapists)) {
    return (
      <Shell>
        <div className="mx-auto h-64 max-w-xl animate-pulse rounded-[28px] bg-white/70" aria-label="Loading" />
      </Shell>
    );
  }

  if (!state.eligible) {
    return (
      <Shell>
        <Notice
          title="There's no plan to move right now"
          actions={
            <>
              <Link href="/therapist-selection" className={primaryBtn}>See all therapists</Link>
              <Link href="/dashboard" className={ghostBtn}>Back to your dashboard</Link>
            </>
          }
        >
          Switching moves sessions you&apos;ve paid for but haven&apos;t used yet. If your session has already happened, you
          can book your next one with any therapist you like.
        </Notice>
      </Shell>
    );
  }

  const currentFirst = state.current.name.split(" ")[0];

  if (state.upcoming) {
    const when = new Date(state.upcoming).toLocaleString(undefined, { weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    return (
      <Shell>
        <Notice title={`You have a session booked with ${currentFirst}`} actions={<Link href="/dashboard" className={primaryBtn}>Back to your dashboard</Link>}>
          <p>
            It&apos;s on <strong className="text-[#1f2d27]">{when}</strong>. To switch, first cancel it using the link in your
            booking confirmation email. The session goes straight back to your plan, and then you can choose someone new.
          </p>
        </Notice>
      </Shell>
    );
  }

  if (done) {
    return (
      <Shell>
        <Notice
          title={`You're now with ${done}`}
          actions={<Link href="/dashboard" className={primaryBtn}>Pick a time with {done.split(" ")[0]}</Link>}
        >
          Your {state.plan.planName} plan and price stay the same. We&apos;ve let {done.split(" ")[0]} know. Your past session
          notes are still on your dashboard.
        </Notice>
      </Shell>
    );
  }

  const { plan } = state;
  const sessionsLine = plan.isSubscription
    ? plan.sessionsLeft > 0
      ? `Your ${plan.sessionsLeft} session${plan.sessionsLeft === 1 ? "" : "s"} left this month, and every month after, will be with them.`
      : "From your next month, your sessions will be with them."
    : "Your session will be with them.";

  return (
    <Shell>
      <AnimatePresence mode="wait">
        {!chosen ? (
          <motion.div key="choose" {...fadeUp}>
            <Link href="/dashboard" className="text-sm font-medium text-[#5f6f68] hover:text-[#24382e]">
              ← Back to your dashboard
            </Link>
            <h1 className={`${display.className} mt-4 text-[2rem] leading-tight text-[#1f2d27] sm:text-[2.4rem]`}>
              Find someone who feels right
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#5f6f68]">
              It&apos;s completely normal to need a different fit. Switching is free, your plan stays the same, and{" "}
              {currentFirst} won&apos;t be asked why.
            </p>

            {others.length === 0 ? (
              <div className="mt-10 rounded-[28px] bg-white p-8 text-center text-[15px] text-[#5f6f68]">
                No other therapists are taking bookings just now. Write to us and we&apos;ll help you find someone.
              </div>
            ) : (
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {others.map((t) => {
                  const languages = [t.language, t.languageOther].filter(Boolean).join(", ");
                  return (
                    <article key={t._id || t.id} className="flex flex-col rounded-[28px] bg-white p-6 ring-1 ring-black/[0.03] shadow-[0_8px_24px_-12px_rgba(31,45,39,0.1)]">
                      <div className="flex items-start gap-4">
                        <Avatar t={t} />
                        <div className="min-w-0">
                          <h2 className={`${display.className} truncate text-xl text-[#1f2d27]`}>
                            {t.firstName} {t.lastName}
                          </h2>
                          <p className="mt-1 text-[13px] text-[#5f6f68]">
                            {[t.yearsOfExperience != null ? `${t.yearsOfExperience} yrs experience` : null, languages].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </div>
                      {t.bio && <p className="mt-4 line-clamp-3 text-[14px] leading-relaxed text-[#4c5c55]">{t.bio}</p>}
                      {(t.specialties || []).length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {t.specialties.slice(0, 4).map((s) => (
                            <span key={s} className="rounded-full bg-[#f6f4ee] px-3 py-1 text-[12px] font-medium text-[#3d4f47]">{s}</span>
                          ))}
                        </div>
                      )}
                      <div className="mt-auto flex items-center gap-2 pt-6">
                        <button type="button" onClick={() => setChosen(t)} className={primaryBtn}>
                          Choose {t.firstName}
                        </button>
                        <Link href={`/therapist-profile/${t._id || t.id}`} target="_blank" className="rounded-full px-4 py-3 text-sm font-medium text-[#24382e] hover:bg-[#f6f4ee]">
                          View profile
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="confirm" {...fadeUp} className="mx-auto max-w-xl">
            <button type="button" onClick={() => setChosen(null)} className="text-sm font-medium text-[#5f6f68] hover:text-[#24382e]">
              ← Choose someone else
            </button>
            <div className="mt-4 rounded-[28px] bg-white p-7 shadow-[0_8px_24px_-12px_rgba(31,45,39,0.12)] sm:p-8">
              <div className="flex items-center gap-4">
                <Avatar t={chosen} />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5f7a52]">Switching to</p>
                  <h1 className={`${display.className} text-2xl text-[#1f2d27]`}>
                    {chosen.firstName} {chosen.lastName}
                  </h1>
                </div>
              </div>

              <ul className="mt-6 space-y-2 rounded-2xl bg-[#f3f7f0] p-4 text-[14px] leading-relaxed text-[#24382e]">
                <li>• {sessionsLine}</li>
                <li>• Your plan and price don&apos;t change. Switching is free.</li>
                <li>
                  • Your notes from {currentFirst} stay on your dashboard. {chosen.firstName} won&apos;t see them.
                </li>
              </ul>

              <fieldset className="mt-7">
                <legend className="text-sm font-semibold text-[#1f2d27]">What made you want to switch?</legend>
                <p className="mt-1 text-[13px] text-[#5f6f68]">Only the Reliefy team sees this. It helps us match people better.</p>
                <div className="mt-3 space-y-2">
                  {SWITCH_REASONS.map((r) => (
                    <label
                      key={r.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-[14px] transition ${
                        reason === r.id ? "border-[#24382e] bg-[#f6f4ee]" : "border-[#24382e]/10 hover:border-[#24382e]/25"
                      }`}
                    >
                      <input type="radio" name="reason" value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)} className="accent-[#24382e]" />
                      {r.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="mt-5 block">
                <span className="text-sm font-semibold text-[#1f2d27]">Anything else? (optional)</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, SWITCH_NOTE_MAX))}
                  rows={3}
                  placeholder="For example, what you're hoping will feel different"
                  className="mt-2 w-full rounded-2xl border border-[#24382e]/10 bg-white px-4 py-3 text-[14px] text-[#1f2d27] outline-none focus:border-[#24382e]/40 focus:ring-2 focus:ring-[#9cb88a]/40"
                />
              </label>

              {error && (
                <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-[13px] text-red-700">
                  {error}
                </p>
              )}

              <button type="button" onClick={confirm} disabled={!reason || saving} className={`${primaryBtn} mt-6 w-full`}>
                {saving ? "Switching…" : `Switch to ${chosen.firstName}`}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Shell>
  );
}
