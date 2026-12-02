"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import config from "@/config";
import { MOODS } from "@/lib/moodDay";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

const CRISIS_LINE = { name: "Tele-MANAS", number: "14416" };

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date())
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

function dayLabel(day) {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { weekday: "narrow" }).format(new Date(Date.UTC(y, m - 1, d, 6)));
}

function Card({ title, action, children, className = "" }) {
  return (
    <section className={`rounded-3xl border border-emerald-900/[0.06] bg-white p-6 shadow-[0_1px_2px_rgba(16,40,32,0.04)] ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800/60">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function MoodCheckin({ today, onSaved }) {
  const [editing, setEditing] = useState(!today);
  const [mood, setMood] = useState(today?.mood || null);
  const [note, setNote] = useState(today?.note || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setEditing(!today);
    setMood(today?.mood || null);
    setNote(today?.note || "");
  }, [today]);

  const save = async () => {
    if (!mood) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/me/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, note }),
      });
      if (!res.ok) throw new Error();
      onSaved(await res.json());
      setEditing(false);
    } catch {
      setError("Couldn't save that. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!editing && today) {
    const m = MOODS.find((x) => x.value === today.mood);
    return (
      <Card
        title="Today's check-in"
        action={
          <button onClick={() => setEditing(true)} className="text-sm font-medium text-emerald-700 hover:text-emerald-900">
            Change
          </button>
        }
      >
        <div className="flex items-center gap-4">
          <span className="text-4xl" aria-hidden>{m?.emoji}</span>
          <div>
            <p className="font-medium text-[#1e2d2a]">You&apos;re feeling {m?.label.toLowerCase()} today</p>
            {today.note ? (
              <p className="mt-1 text-sm text-[#5c6e6a]">&ldquo;{today.note}&rdquo;</p>
            ) : (
              <p className="mt-1 text-sm text-[#5c6e6a]">Thanks for checking in. Small habits add up.</p>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Daily check-in">
      <p className={`${display.className} text-2xl text-[#1e2d2a]`}>How are you feeling right now?</p>
      <div className="mt-5 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Mood">
        {MOODS.map((m) => {
          const selected = mood === m.value;
          return (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setMood(m.value)}
              className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-3 transition ${
                selected
                  ? "border-emerald-600 bg-emerald-50 shadow-sm"
                  : "border-emerald-900/10 hover:border-emerald-600/40 hover:bg-emerald-50/40"
              }`}
            >
              <span className="text-2xl sm:text-3xl" aria-hidden>{m.emoji}</span>
              <span className="text-[11px] font-medium text-[#3d4f4c] sm:text-xs">{m.label}</span>
            </button>
          );
        })}
      </div>
      {mood && (
        <>
          <label htmlFor="mood-note" className="mt-5 block text-sm font-medium text-[#3d4f4c]">
            Anything on your mind? <span className="font-normal text-[#5c6e6a]">(optional, private to you)</span>
          </label>
          <textarea
            id="mood-note"
            rows={2}
            maxLength={280}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="One line is enough"
            className="mt-2 w-full resize-none rounded-2xl border border-emerald-900/10 bg-[#f7faf8] px-4 py-3 text-sm text-[#1e2d2a] outline-none focus:border-emerald-600 focus:bg-white"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-[#5c6e6a]/70">{note.length}/280</span>
            <div className="flex gap-2">
              {today && (
                <button onClick={() => setEditing(false)} className="rounded-full px-4 py-2 text-sm text-[#5c6e6a] hover:bg-emerald-50">
                  Cancel
                </button>
              )}
              <button
                onClick={save}
                disabled={saving}
                className="rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save check-in"}
              </button>
            </div>
          </div>
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        </>
      )}
    </Card>
  );
}

function SupportNudge({ therapist }) {
  return (
    <section className="rounded-3xl border border-amber-200/60 bg-amber-50/80 p-6">
      <p className={`${display.className} text-xl text-amber-950`}>Rough day? You don&apos;t have to carry it alone.</p>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-amber-950/85">
        {therapist?.calendly && (
          <li>
            Book a session with {therapist.name.split(" ")[0]}:{" "}
            <a href={therapist.calendly} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              see open slots
            </a>
          </li>
        )}
        <li>Try a slow breath: in for 4, hold for 4, out for 6. Repeat five times.</li>
        <li>
          If you feel unsafe or are thinking about hurting yourself, call{" "}
          <a href={`tel:${CRISIS_LINE.number}`} className="font-semibold underline">
            {CRISIS_LINE.name} {CRISIS_LINE.number}
          </a>{" "}
          (free, 24×7) or your local emergency number.
        </li>
      </ul>
    </section>
  );
}

function MoodTrend({ days, entries }) {
  const byDay = useMemo(() => Object.fromEntries(entries.map((e) => [e.day, e])), [entries]);
  const checkedIn = entries.length;
  const avg = checkedIn ? entries.reduce((s, e) => s + e.mood, 0) / checkedIn : null;
  const avgMood = avg ? MOODS[Math.round(avg) - 1] : null;

  return (
    <Card
      title="Last 14 days"
      action={<span className="text-xs text-[#5c6e6a]">{checkedIn} of {days.length} days checked in</span>}
    >
      <div className="flex h-32 items-end gap-1.5" role="img" aria-label={`Mood over the last ${days.length} days`}>
        {days.map((day) => {
          const e = byDay[day];
          const h = e ? 20 + (e.mood - 1) * 20 : 0;
          const m = e && MOODS[e.mood - 1];
          return (
            <div key={day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              {e ? (
                <div
                  title={`${day}: ${m.label}${e.note ? ` — ${e.note}` : ""}`}
                  className="w-full rounded-t-md rounded-b-sm bg-emerald-600/80"
                  style={{ height: `${h}%`, opacity: 0.45 + e.mood * 0.11 }}
                />
              ) : (
                <div className="h-1 w-full rounded-full bg-emerald-900/10" />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1.5">
        {days.map((day) => (
          <span key={day} className="flex-1 text-center text-[10px] text-[#5c6e6a]/70">{dayLabel(day)}</span>
        ))}
      </div>
      <p className="mt-4 text-sm text-[#5c6e6a]">
        {avgMood
          ? <>On average you&apos;ve been feeling <strong className="text-[#1e2d2a]">{avgMood.label.toLowerCase()}</strong> {avgMood.emoji}. Bring this up in your next session if something stands out.</>
          : "Check in daily and your mood trend will build up here."}
      </p>
    </Card>
  );
}

// The booking flow (therapist-selection → confirm-booking) reads the plan, email and
// phone from sessionStorage, normally filled by the questionnaire. A signed-in client
// coming from the dashboard skips it, so seed those from their account.
function prepareTherapistSelection(user) {
  try {
    if (!sessionStorage.getItem("selectedPriceId")) {
      const starter = config.stripe.plans.find((p) => p.name === "Starter Care");
      if (starter) sessionStorage.setItem("selectedPriceId", starter.priceId);
    }
    const raw = sessionStorage.getItem("questionnaireAnswers");
    const answers = raw ? JSON.parse(raw) : {};
    if (!answers.email && user?.email) answers.email = user.email;
    if (!answers.phone && user?.phone) {
      // Stored phones already include the country code.
      answers.phone = user.phone;
      sessionStorage.setItem("phoneCode", "");
    }
    sessionStorage.setItem("questionnaireAnswers", JSON.stringify(answers));
  } catch {
    /* storage blocked: confirm-booking will ask them to fill the intake form */
  }
}

function TherapistCard({ therapist, plan, sessionsCompleted, user }) {
  if (!therapist) {
    return (
      <Card title="Your therapist">
        <p className="font-medium text-[#1e2d2a]">You haven&apos;t booked a session yet.</p>
        <p className="mt-1 text-sm text-[#5c6e6a]">Browse our therapists and pick someone who feels right.</p>
        <Link href="/therapist-selection" onClick={() => prepareTherapistSelection(user)} className="mt-4 inline-flex rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
          Find a therapist
        </Link>
      </Card>
    );
  }

  const left = plan ? Math.max(plan.sessionsTotal - plan.sessionsUsed, 0) : 0;

  return (
    <Card title="Your therapist">
      <div className="flex items-center gap-4">
        {therapist.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={therapist.photo} alt="" className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-lg font-semibold text-emerald-800">
            {therapist.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-semibold text-[#1e2d2a]">{therapist.name}</p>
          {therapist.specialties.length > 0 && (
            <p className="truncate text-sm text-[#5c6e6a]">{therapist.specialties.slice(0, 3).join(" · ")}</p>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#f6f9f7] p-3">
          <p className="text-2xl font-semibold text-[#1e2d2a]">{plan ? left : 0}</p>
          <p className="text-xs text-[#5c6e6a]">{plan ? `of ${plan.sessionsTotal} sessions left` : "sessions left"}</p>
        </div>
        <div className="rounded-2xl bg-[#f6f9f7] p-3">
          <p className="text-2xl font-semibold text-[#1e2d2a]">{sessionsCompleted}</p>
          <p className="text-xs text-[#5c6e6a]">sessions completed</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {left > 0 && therapist.calendly ? (
          <a
            href={therapist.calendly}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Book next session
          </a>
        ) : (
          <Link
            href="/#pricing"
            className="inline-flex rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            {left > 0 ? "See plans" : "Book more sessions"}
          </Link>
        )}
        <Link href={`/therapist-profile/${therapist.id}`} className="inline-flex rounded-full px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50">
          View profile
        </Link>
      </div>
    </Card>
  );
}

function SessionNotes({ notes }) {
  if (!notes.length) {
    return (
      <Card title="Session notes">
        <p className="text-sm leading-relaxed text-[#5c6e6a]">
          After each session, your therapist&apos;s summary and the small steps to try before you meet again will show up here.
        </p>
      </Card>
    );
  }

  const [latest, ...older] = notes;
  return (
    <Card title="Session notes">
      <p className="text-xs text-[#5c6e6a]">
        {formatDate(latest.sessionDate)}{latest.therapistName ? ` · ${latest.therapistName}` : ""}
      </p>
      {latest.summary && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#1e2d2a]">{latest.summary}</p>}
      {latest.homework && (
        <div className="mt-4 rounded-2xl bg-emerald-50/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800/70">Try this before next time</p>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#1e2d2a]">{latest.homework}</p>
        </div>
      )}
      {older.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium text-emerald-800">Earlier sessions ({older.length})</summary>
          <ul className="mt-3 space-y-3">
            {older.map((n) => (
              <li key={n.id} className="border-l-2 border-emerald-900/10 pl-3">
                <p className="text-xs text-[#5c6e6a]">{formatDate(n.sessionDate)}</p>
                {n.summary && <p className="mt-1 whitespace-pre-line text-[#3d4f4c]">{n.summary}</p>}
                {n.homework && <p className="mt-1 whitespace-pre-line text-[#3d4f4c]"><strong>Try:</strong> {n.homework}</p>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  );
}

function CommunityCard({ hasCommunity, inviteUrl }) {
  return (
    <Card title="Community">
      {hasCommunity ? (
        <>
          <p className="font-medium text-[#1e2d2a]">You&apos;re part of the {config.appName} community.</p>
          <p className="mt-1 text-sm text-[#5c6e6a]">Drop in whenever you need people who get it.</p>
          {inviteUrl && (
            <a href={inviteUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
              Open community
            </a>
          )}
        </>
      ) : (
        <>
          <p className="font-medium text-[#1e2d2a]">Talk to people going through the same thing.</p>
          <p className="mt-1 text-sm text-[#5c6e6a]">Anonymous, moderated, and kind.</p>
          <Link href="/#pricing" className="mt-4 inline-flex rounded-full px-4 py-2 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-700/30 hover:bg-emerald-50">
            Join the community
          </Link>
        </>
      )}
    </Card>
  );
}

function PlanCard({ subscription, onChanged }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endsOn = subscription.accessEndsAt
    ? new Date(subscription.accessEndsAt).toLocaleDateString("en-IN", { day: "numeric", month: "long" })
    : null;

  const cancel = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/me/subscription", { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Couldn't cancel. Please try again.");
        return;
      }
      setConfirming(false);
      await onChanged();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title="Your plan">
      <p className="font-medium text-[#1e2d2a]">{subscription.planName || "Monthly plan"}</p>
      {subscription.canCancel ? (
        <>
          <p className="mt-1 text-sm text-[#5c6e6a]">Renews monthly. Cancel anytime — no further charges.</p>
          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="mt-4 text-sm font-semibold text-[#5c6e6a] underline underline-offset-4 hover:text-red-700"
            >
              Cancel plan
            </button>
          ) : (
            <div className="mt-4 rounded-2xl bg-red-50/70 p-4">
              <p className="text-sm text-[#1e2d2a]">
                Cancel your plan? You won&apos;t be charged again, and you keep everything you&apos;ve paid for until
                your next billing date.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={cancel}
                  className="rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                >
                  {busy ? "Cancelling…" : "Yes, cancel"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirming(false)}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-700/30 hover:bg-emerald-50"
                >
                  Keep my plan
                </button>
              </div>
            </div>
          )}
          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
        </>
      ) : (
        <p className="mt-1 text-sm text-[#5c6e6a]">
          Cancelled. {endsOn ? `You still have access until ${endsOn}.` : "Your access has ended."} You won&apos;t be
          charged again.
        </p>
      )}
    </Card>
  );
}

function DashboardContent() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Cashfree redirects here after a Community Care checkout; send failed payments to the retry page.
  useEffect(() => {
    if (!orderId) return;
    (async () => {
      try {
        const res = await fetch(`/api/cashfree/verify-order?order_id=${encodeURIComponent(orderId)}`);
        if (!res.ok) return;
        const v = await res.json();
        if (!v.paid && v.status !== "ACTIVE" && v.status !== "PENDING") {
          router.replace(`/payment-failed?order_id=${encodeURIComponent(orderId)}&plan=${encodeURIComponent("Community Care")}`);
        }
      } catch {
        /* show the dashboard anyway */
      }
    })();
  }, [orderId, router]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/me/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setData(await res.json());
      setError("");
    } catch {
      setError("We couldn't load your dashboard. Please refresh the page.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const today = data?.moods.days[data.moods.days.length - 1];
  const todayEntry = data?.moods.entries.find((e) => e.day === today) || null;

  const handleSaved = (entry) => {
    setData((prev) => {
      const entries = prev.moods.entries.filter((e) => e.day !== entry.day).concat(entry);
      return { ...prev, moods: { ...prev.moods, entries } };
    });
  };

  const firstName = data?.user.name?.split(" ")[0] || session?.user?.name?.split(" ")[0] || null;

  return (
    <div className="min-h-[100dvh] bg-[#f6f9f7]">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/" className={`${display.className} text-xl font-semibold text-[#1e2d2a]`}>{config.appName}</Link>
        <button onClick={() => signOut({ callbackUrl: "/" })} className="rounded-full px-3 py-1.5 text-sm text-[#5c6e6a] hover:bg-emerald-50">
          Sign out
        </button>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <h1 className={`${display.className} text-3xl text-[#1e2d2a] sm:text-4xl`}>
          {greeting()}{firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="mt-1 text-[#5c6e6a]">This is your space. Take what you need today.</p>

        {error && <p className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}

        {!data && !error && (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <div className="h-56 animate-pulse rounded-3xl bg-emerald-900/[0.04] lg:col-span-2" />
            <div className="h-56 animate-pulse rounded-3xl bg-emerald-900/[0.04]" />
          </div>
        )}

        {data && (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <MoodCheckin today={todayEntry} onSaved={handleSaved} />
              {todayEntry && todayEntry.mood <= 2 && <SupportNudge therapist={data.therapist} />}
              <MoodTrend days={data.moods.days} entries={data.moods.entries} />
              <SessionNotes notes={data.notes} />
            </div>
            <div className="space-y-5">
              <TherapistCard therapist={data.therapist} plan={data.plan} sessionsCompleted={data.sessionsCompleted} user={data.user} />
              <CommunityCard hasCommunity={data.user.hasCommunity} inviteUrl={data.user.communityInviteUrl} />
              {data.subscription && <PlanCard subscription={data.subscription} onChanged={load} />}
            </div>
          </div>
        )}

        <p className="mt-10 text-center text-xs leading-relaxed text-[#5c6e6a]/80">
          {config.appName} is not a crisis service. If you&apos;re in danger or thinking about suicide, call{" "}
          <a href={`tel:${CRISIS_LINE.number}`} className="font-semibold underline">{CRISIS_LINE.name} {CRISIS_LINE.number}</a> or your local emergency number.
        </p>
      </main>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#f6f9f7]" />}>
      <DashboardContent />
    </Suspense>
  );
}
