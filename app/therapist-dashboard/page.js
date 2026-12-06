"use client";

import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback, useMemo } from "react";
import { Fraunces } from "next/font/google";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import { normalizePayout } from "@/lib/payoutDetails";
import { CERTIFICATE_MAX_BYTES, CERTIFICATE_MIME_TYPES, LICENCE_TYPES, licenceType } from "@/lib/licenceTypes";
import {
  COUNTRY_OPTIONS,
  LANGUAGE_OPTIONS,
} from "@/lib/therapistSignupConstants";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

const THERAPY_TYPES = [
  "Cognitive Behavioral Therapy",
  "Psychodynamic Therapy",
  "Humanistic Therapy",
  "Integrative Therapy",
  "Other",
];
const SPECIALTIES = [
  "Anxiety",
  "Depression",
  "Relationship Issues",
  "Trauma",
  "LGBTQ+",
  "Substance Abuse",
  "Eating Disorders",
  "Other",
];
const CLIENT_FOCUS = [
  "Adults",
  "Adolescents",
  "Children",
  "Elderly",
  "Couples",
  "Families",
  "Other",
];
const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];



const inputClass =
  "w-full rounded-xl border border-emerald-900/10 bg-white px-4 py-3 text-sm text-[#1e2d2a] shadow-sm outline-none transition-all duration-200 placeholder:text-[#5c6e6a]/40 focus:border-emerald-500/50 focus:ring-[3px] focus:ring-emerald-500/15 focus:shadow-md";

function TagList({ items }) {
  if (!items?.length) return <span className="text-[#5c6e6a]/40 italic text-xs">Not specified</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <span
          key={t}
          className="rounded-full bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/50 px-3 py-1 text-xs font-medium text-emerald-700"
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function InfoRow({ label, icon, children }) {
  return (
    <div className="flex items-start gap-3 py-2">
      {icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50/80 text-emerald-600">
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/50 mb-0.5">
          {label}
        </span>
        <div className="text-sm text-[#1e2d2a]">{children}</div>
      </div>
    </div>
  );
}

function CheckboxGroup({ options, value, onChange }) {
  const selected = value || [];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() =>
              onChange(
                active ? selected.filter((s) => s !== opt) : [...selected, opt]
              )
            }
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
              active
                ? "border-emerald-500/50 bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-500/10"
                : "border-emerald-900/8 bg-white text-[#5c6e6a] hover:border-emerald-400/40 hover:bg-emerald-50/50 hover:text-emerald-700"
            }`}
          >
            {active && (
              <svg className="mr-1 -ml-0.5 inline h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            )}
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function AvailabilityEditor({ value, onChange }) {
  const slots = value?.length
    ? value
    : WEEKDAYS.map((day) => ({
        day,
        enabled: false,
        startTime: "09:00",
        endTime: "17:00",
      }));

  const update = (i, patch) => {
    const next = [...slots];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {slots.map((slot, i) => (
        <div
          key={slot.day}
          className={`flex flex-col gap-2 rounded-xl border px-4 py-3 transition-all duration-200 sm:flex-row sm:items-center ${
            slot.enabled
              ? "border-emerald-400/40 bg-emerald-50/60 shadow-sm shadow-emerald-500/5"
              : "border-emerald-900/6 bg-white/60 hover:border-emerald-900/12"
          }`}
        >
          <label className="flex items-center gap-3 sm:w-32">
            <input
              type="checkbox"
              checked={slot.enabled}
              onChange={(e) => update(i, { enabled: e.target.checked })}
              className="h-4 w-4 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500/40"
            />
            <span className={`text-sm font-medium ${slot.enabled ? "text-emerald-800" : "text-[#5c6e6a]/70"}`}>
              {slot.day}
            </span>
          </label>
          {slot.enabled && (
            <div className="flex items-center gap-2 text-xs">
              <input
                type="time"
                value={slot.startTime}
                onChange={(e) => update(i, { startTime: e.target.value })}
                className="rounded-lg border border-emerald-200/60 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20"
              />
              <span className="text-[#5c6e6a]/40 font-medium">—</span>
              <input
                type="time"
                value={slot.endTime}
                onChange={(e) => update(i, { endTime: e.target.value })}
                className="rounded-lg border border-emerald-200/60 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}


const SUMMARY_MAX = 2000;
const HOMEWORK_MAX = 1000;

function todayInputValue() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatNoteDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const HOMEWORK_STATUS = {
  done: { label: "Member says: done", cls: "bg-emerald-100 text-emerald-800", emoji: "✅" },
  tried: { label: "Member says: tried some", cls: "bg-amber-100 text-amber-800", emoji: "🌓" },
  not_yet: { label: "Member says: not yet", cls: "bg-slate-100 text-slate-700", emoji: "⏳" },
};

function HomeworkBadge({ status }) {
  const s = HOMEWORK_STATUS[status];
  return (
    <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${s ? s.cls : "bg-white text-[#5c6e6a]/60 ring-1 ring-emerald-900/10"}`}>
      {s ? `${s.emoji} ${s.label}` : "No update from member yet"}
    </span>
  );
}

// Shown only when the member opted in. Averages and tags only; never note text.
function CheckinSummary({ summary }) {
  const fmt = (v) => (v == null ? "–" : `${v}/5`);
  return (
    <div className="mx-6 mt-5 rounded-2xl bg-[#f6f4ee] px-5 py-4 sm:mx-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/70">Shared check-ins · last 14 days</p>
        <span className="text-xs text-[#5c6e6a]">{summary.count} check-in{summary.count === 1 ? "" : "s"}</span>
      </div>
      {summary.count === 0 ? (
        <p className="mt-2 text-sm text-[#5c6e6a]">No check-ins in the last two weeks.</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              ["Mood", summary.mood, "bg-[#e7efe0]"],
              ["Sleep", summary.sleep, "bg-[#ece9fb]"],
              ["Energy", summary.energy, "bg-[#fde7d6]"],
            ].map(([l, v, bg]) => (
              <div key={l} className={`rounded-xl py-2 ${bg}`}>
                <p className="text-[11px] text-[#1e2d2a]/70">{l}</p>
                <p className={`${display.className} text-xl text-[#1e2d2a]`}>{fmt(v)}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-[#5c6e6a]">
            {summary.lowDays > 0 ? `${summary.lowDays} low day${summary.lowDays === 1 ? "" : "s"}. ` : ""}
            {summary.topTags.length > 0 ? `On their mind: ${summary.topTags.map((t) => t.label).join(", ")}.` : ""}
          </p>
        </>
      )}
    </div>
  );
}

function ClientNoteCard({ booking, onSaved }) {
  const [sessionDate, setSessionDate] = useState(todayInputValue);
  const [summary, setSummary] = useState("");
  const [homework, setHomework] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const sessionsLeft = Math.max(booking.sessionsTotal - booking.sessionsUsed, 0);
  const visibleNotes = showAll ? booking.notes : booking.notes.slice(0, 2);

  const submit = async (e) => {
    e.preventDefault();
    if (!summary.trim()) {
      setError("Add a short summary of the session.");
      return;
    }
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch(`/api/therapist/bookings/${booking.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionDate, summary, homework }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Couldn't save the note. Please try again.");
        return;
      }
      onSaved(data.booking);
      setSummary("");
      setHomework("");
      setSessionDate(todayInputValue());
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-[28px] bg-white shadow-[0_1px_2px_rgba(31,45,39,0.04),0_8px_24px_-12px_rgba(31,45,39,0.08)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900/5 px-6 py-4 sm:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-bold text-white shadow-sm">
            {(booking.client.charAt(0) || "C").toUpperCase()}
          </div>
          <div className="min-w-0">
            <h3 className={`${display.className} truncate text-lg font-semibold text-[#1e2d2a]`}>
              {booking.client}
            </h3>
            <p className="text-xs text-[#5c6e6a]/60">{booking.planName}</p>
          </div>
        </div>
        <span className="rounded-full bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/50 px-3 py-1 text-xs font-medium text-emerald-700">
          {booking.sessionsUsed}/{booking.sessionsTotal} sessions · {sessionsLeft} left
        </span>
      </div>

      {booking.checkins && <CheckinSummary summary={booking.checkins} />}

      <div className="grid gap-6 px-6 py-6 sm:px-8 lg:grid-cols-2">
        <form onSubmit={submit} className="space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/50">
            Add session note
          </p>
          <div>
            <label htmlFor={`date-${booking.id}`} className="mb-1.5 block text-xs font-medium text-[#5c6e6a]">
              Session date
            </label>
            <input
              id={`date-${booking.id}`}
              type="date"
              value={sessionDate}
              max={todayInputValue()}
              onChange={(e) => setSessionDate(e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor={`summary-${booking.id}`} className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#5c6e6a]">
              <span>Summary</span>
              <span className="text-[#5c6e6a]/40">{summary.length}/{SUMMARY_MAX}</span>
            </label>
            <textarea
              id={`summary-${booking.id}`}
              rows={4}
              maxLength={SUMMARY_MAX}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What you explored together, in words they will understand"
              className={`${inputClass} resize-y`}
            />
          </div>
          <div>
            <label htmlFor={`homework-${booking.id}`} className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#5c6e6a]">
              <span>Try this before next time</span>
              <span className="text-[#5c6e6a]/40">{homework.length}/{HOMEWORK_MAX}</span>
            </label>
            <textarea
              id={`homework-${booking.id}`}
              rows={3}
              maxLength={HOMEWORK_MAX}
              value={homework}
              onChange={(e) => setHomework(e.target.value)}
              placeholder="Optional: a small exercise or reflection"
              className={`${inputClass} resize-y`}
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:shadow-lg disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save note"}
            </button>
            {saved && <span className="text-sm font-medium text-emerald-700">Shared with {booking.client}</span>}
          </div>
          <p className="text-xs text-[#5c6e6a]/50">
            They see this on their dashboard. Saving a note counts one session.
          </p>
        </form>

        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/50">
            Past notes
          </p>
          {booking.notes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-emerald-900/10 px-4 py-6 text-center text-sm text-[#5c6e6a]/50">
              No notes yet for this member.
            </p>
          ) : (
            <div className="space-y-3">
              {visibleNotes.map((n) => (
                <div key={n.id} className="rounded-xl border border-emerald-100/60 bg-emerald-50/40 px-4 py-3">
                  <p className="text-xs font-semibold text-emerald-700">{formatNoteDate(n.sessionDate)}</p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#1e2d2a]">{n.summary}</p>
                  {n.homework && (
                    <div className="mt-2 rounded-lg bg-white/80 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/50">
                        Try this before next time
                      </p>
                      <p className="mt-0.5 whitespace-pre-line text-sm text-[#5c6e6a]">{n.homework}</p>
                      <HomeworkBadge status={n.homeworkStatus} />
                    </div>
                  )}
                </div>
              ))}
              {booking.notes.length > 2 && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  {showAll ? "Show fewer" : `Show all ${booking.notes.length} notes`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewNotice({ status, what }) {
  const rejected = status === "rejected";
  return (
    <div className="rounded-[28px] bg-white px-6 py-16 text-center shadow-[0_1px_2px_rgba(31,45,39,0.04),0_8px_24px_-12px_rgba(31,45,39,0.08)] sm:px-8">
      <p className="text-3xl">{rejected ? "✏️" : "⏳"}</p>
      <h3 className="mt-3 text-lg font-semibold text-[#1e2d2a]">
        {rejected ? "Your profile needs a few changes" : "Your profile is under review"}
      </h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#5c6e6a]">
        {rejected
          ? `Update your profile and we'll review it again. Your ${what} will appear here once you're approved.`
          : `We're checking your credentials. Once you're approved, members can book you and your ${what} will appear here.`}
      </p>
    </div>
  );
}

function ClientsPanel({ approved = true, reviewStatus }) {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!approved) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/therapist/bookings");
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || "Couldn't load your members.");
          setBookings([]);
          return;
        }
        setBookings(data.bookings || []);
      } catch {
        if (!cancelled) {
          setError("Network error. Please try refreshing the page.");
          setBookings([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [approved]);

  const replaceBooking = (updated) =>
    setBookings((prev) => prev.map((b) => (b.id === updated.id ? { ...updated, checkins: b.checkins } : b)));

  if (!approved) return <ReviewNotice status={reviewStatus} what="members" />;

  if (bookings === null) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
      </div>
    );
  }

  if (error || bookings.length === 0) {
    return (
      <div className="rounded-[28px] bg-white shadow-[0_1px_2px_rgba(31,45,39,0.04),0_8px_24px_-12px_rgba(31,45,39,0.08)]">
        <div className="flex flex-col items-center justify-center px-6 py-20 sm:px-8">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100/50">
            <svg className="h-10 w-10 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
          </div>
          <h3 className="text-lg font-semibold text-[#1e2d2a]">{error ? "Something went wrong" : "No members yet"}</h3>
          <p className="mt-2 max-w-xs text-center text-sm leading-relaxed text-[#5c6e6a]/60">
            {error || "Once a member books and pays for a plan with you, they'll appear here so you can share session notes."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {bookings.map((b) => (
        <ClientNoteCard key={b.id} booking={b} onSaved={replaceBooking} />
      ))}
    </div>
  );
}

const inr = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const CARD = "rounded-[28px] bg-white shadow-[0_1px_2px_rgba(31,45,39,0.04),0_8px_24px_-12px_rgba(31,45,39,0.08)]";

const EMPTY_PAYOUT_FORM = { method: "upi", accountHolder: "", upiId: "", accountNumber: "", accountNumberConfirm: "", ifsc: "" };

/** Where the therapist's earnings are paid: a UPI ID or a bank account. */
function PayoutDetailsCard({ onSaved }) {
  const [saved, setSaved] = useState(undefined); // undefined = loading, null = none yet
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_PAYOUT_FORM);
  const [error, setError] = useState({ message: "", field: "" });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/therapist/payout-details");
        const json = await res.json().catch(() => ({}));
        if (!cancelled) setSaved(res.ok ? json.payout : null);
      } catch {
        if (!cancelled) setSaved(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const startEdit = () => {
    // Account numbers are never sent back, so a change means typing the details in again.
    setForm({ ...EMPTY_PAYOUT_FORM, method: saved?.method || "upi", accountHolder: saved?.accountHolder || "" });
    setError({ message: "", field: "" });
    setNotice("");
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    const { value, error: msg, field } = normalizePayout(form);
    if (msg) {
      setError({ message: msg, field });
      return;
    }
    setBusy(true);
    setError({ message: "", field: "" });
    try {
      const res = await fetch("/api/therapist/payout-details", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...value, accountNumberConfirm: form.accountNumberConfirm }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError({
          message: json.error || "Couldn't save. Please try again.",
          field: json.field || "",
          reauth: json.code === "reauth",
        });
        return;
      }
      setSaved(json.payout);
      setEditing(false);
      setNotice("Saved. We've emailed you a confirmation.");
      onSaved?.();
    } catch {
      setError({ message: "Network error. Please try again.", field: "" });
    } finally {
      setBusy(false);
    }
  };

  if (saved === undefined) return <div className={`${CARD} h-28 animate-pulse`} />;

  const fieldClass = (k) => `${inputClass} ${error.field === k ? "border-red-400 focus:border-red-400 focus:ring-red-400/15" : ""}`;
  const label = "mb-1.5 block text-xs font-semibold text-[#5c6e6a]";

  return (
    <div className={`${CARD} px-6 py-5 sm:px-8`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={`${display.className} text-lg font-semibold text-[#1e2d2a]`}>Payout details</h2>
          <p className="mt-0.5 text-sm text-[#5c6e6a]">Where we send your earnings.</p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              saved ? "text-emerald-700 ring-1 ring-emerald-600/30 hover:bg-emerald-50" : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {saved ? "Change" : "Add payout details"}
          </button>
        )}
      </div>

      {!editing && !saved && (
        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Add a UPI ID or bank account so we can pay you. Payouts can&apos;t be sent until you do.
        </p>
      )}

      {!editing && saved && (
        <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-[#5c6e6a]/70">Account holder</dt>
            <dd className="font-medium text-[#1e2d2a]">{saved.accountHolder}</dd>
          </div>
          {saved.method === "upi" ? (
            <div>
              <dt className="text-xs text-[#5c6e6a]/70">UPI ID</dt>
              <dd className="break-all font-medium text-[#1e2d2a]">{saved.upiId}</dd>
            </div>
          ) : (
            <>
              <div>
                <dt className="text-xs text-[#5c6e6a]/70">Bank account</dt>
                <dd className="font-medium text-[#1e2d2a]">{saved.accountNumberMasked}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5c6e6a]/70">IFSC</dt>
                <dd className="font-medium text-[#1e2d2a]">{saved.ifsc}</dd>
              </div>
            </>
          )}
        </dl>
      )}

      {notice && !editing && <p className="mt-3 text-sm text-emerald-700">{notice}</p>}

      {editing && (
        <form onSubmit={save} className="mt-4 space-y-4" noValidate>
          <div role="radiogroup" aria-label="Payout method" className="inline-flex rounded-full bg-emerald-50 p-1">
            {[
              ["upi", "UPI"],
              ["bank", "Bank account"],
            ].map(([m, l]) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={form.method === m}
                onClick={() => setForm((f) => ({ ...f, method: m }))}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  form.method === m ? "bg-white text-emerald-800 shadow-sm" : "text-[#5c6e6a] hover:text-emerald-800"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={label}>Account holder name</span>
              <input className={fieldClass("accountHolder")} value={form.accountHolder} onChange={set("accountHolder")} autoComplete="name" maxLength={100} placeholder="As on your bank account" />
            </label>

            {form.method === "upi" ? (
              <label className="block">
                <span className={label}>UPI ID</span>
                <input className={fieldClass("upiId")} value={form.upiId} onChange={set("upiId")} autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={320} placeholder="name@okhdfcbank" />
              </label>
            ) : (
              <>
                <label className="block">
                  <span className={label}>IFSC code</span>
                  <input className={`${fieldClass("ifsc")} uppercase`} value={form.ifsc} onChange={set("ifsc")} autoCapitalize="characters" autoCorrect="off" spellCheck={false} maxLength={11} placeholder="HDFC0001234" />
                </label>
                <label className="block">
                  <span className={label}>Account number</span>
                  <input className={fieldClass("accountNumber")} value={form.accountNumber} onChange={set("accountNumber")} inputMode="numeric" autoComplete="off" maxLength={22} />
                </label>
                <label className="block">
                  <span className={label}>Account number again</span>
                  <input
                    className={fieldClass("accountNumberConfirm")}
                    value={form.accountNumberConfirm}
                    onChange={set("accountNumberConfirm")}
                    onPaste={(e) => e.preventDefault()}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={22}
                  />
                </label>
              </>
            )}
          </div>

          {error.message && (
            <p className="text-sm text-red-700">
              {error.message}
              {error.reauth && (
                <>
                  {" "}
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/therapist-signin" })}
                    className="font-semibold underline underline-offset-2"
                  >
                    Sign in again
                  </button>
                </>
              )}
            </p>
          )}
          <p className="text-xs text-[#5c6e6a]/70">
            Only the Reliefy team sees these details, to send your payouts. We email you whenever they change.
          </p>

          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
              {busy ? "Saving…" : "Save payout details"}
            </button>
            <button type="button" disabled={busy} onClick={() => setEditing(false)} className="rounded-full px-5 py-2 text-sm font-semibold text-[#5c6e6a] hover:bg-emerald-50">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function EarningsPanel({ approved = true, reviewStatus }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!approved) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/therapist/earnings");
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error || "Couldn't load your earnings.");
          setData({ entries: [] });
          return;
        }
        setData(json);
      } catch {
        if (!cancelled) {
          setError("Network error. Please try refreshing the page.");
          setData({ entries: [] });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [approved]);

  // Pending therapists can set up payout details early; earnings appear once approved.
  if (!approved) {
    return (
      <div className="space-y-5">
        <PayoutDetailsCard />
        <ReviewNotice status={reviewStatus} what="earnings" />
      </div>
    );
  }

  if (data === null) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
      </div>
    );
  }

  const pct = data.platformFeePercent ?? 15;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={`${CARD} px-6 py-5`}>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#5c6e6a]/70">Due to you</p>
          <p className={`${display.className} mt-1 text-3xl font-semibold text-emerald-700`}>{inr(data.due)}</p>
          <p className="mt-1 text-xs text-[#5c6e6a]/70">Paid to your bank/UPI by the Reliefy team.</p>
        </div>
        <div className={`${CARD} px-6 py-5`}>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#5c6e6a]/70">Paid out so far</p>
          <p className={`${display.className} mt-1 text-3xl font-semibold text-[#1e2d2a]`}>{inr(data.paidOut)}</p>
          <p className="mt-1 text-xs text-[#5c6e6a]/70">
            You keep {100 - pct}% of every payment; Reliefy keeps {pct}%.
          </p>
        </div>
      </div>

      <PayoutDetailsCard />

      <div className={`${CARD} overflow-hidden`}>
        <div className="border-b border-emerald-900/5 px-6 py-4 sm:px-8">
          <h2 className={`${display.className} text-lg font-semibold text-[#1e2d2a]`}>Payments from your members</h2>
        </div>
        {error || !data.entries?.length ? (
          <p className="px-6 py-12 text-center text-sm text-[#5c6e6a]/70 sm:px-8">
            {error || "No payments yet. When a member pays for a plan with you, it shows up here."}
          </p>
        ) : (
          <ul className="divide-y divide-emerald-900/5">
            {data.entries.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 sm:px-8">
                <div>
                  <p className="text-sm font-medium text-[#1e2d2a]">{e.planName}</p>
                  <p className="text-xs text-[#5c6e6a]/70">
                    {new Date(e.receivedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    {" · "}paid {inr(e.grossAmount)} − fee {inr(e.platformFee)}
                    {e.payoutReference ? ` · ref ${e.payoutReference}` : ""}
                    {e.payoutTo ? ` · to ${e.payoutTo}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[#1e2d2a]">{inr(e.therapistAmount)}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      e.status === "paid_out" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {e.status === "paid_out" ? "Paid out" : "Due"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

const SETUP_STEPS = [
  {
    title: "Create a free Calendly account",
    body: "Sign up at calendly.com with the Google account you'll run sessions from. The free plan is all you need — don't start a paid trial.",
  },
  {
    title: "Connect your Google Calendar",
    body: "In Calendly → Availability / Calendar sync, connect Google Calendar so members can only pick times you're actually free.",
  },
  {
    title: "Make one 40-minute event and set the location to Google Meet",
    body: "Edit your event type: duration 40 min, Location → Google Meet. Every booking then gets its own private Meet link, sent to you and the member automatically.",
  },
  {
    title: "Set your working hours",
    body: "Add the days and hours you want to take sessions, plus a short buffer between sessions if you like.",
  },
  {
    title: "Paste your Calendly link into your profile",
    body: "Copy the event link (it looks like https://calendly.com/your-name/40min) and add it under Profile → Edit → Booking link. Members only see it after they've paid.",
  },
];

const CALENDLY_RESULT = {
  connected: { ok: true, text: "Calendly connected. Every booking on your calendar now shows up here." },
  declined: { ok: false, text: "Calendly wasn't connected: access was declined." },
  expired: { ok: false, text: "That took too long. Please try connecting again." },
  failed: { ok: false, text: "We couldn't connect Calendly. Please try again in a minute." },
  unavailable: { ok: false, text: "Connecting Calendly isn't switched on yet. Please try again later." },
};

/** Connect the therapist's Calendly so bookings made outside Reliefy are seen and counted. */
function CalendlyConnectCard() {
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/therapist/calendly");
      if (res.ok) setState(await res.json());
    } catch {
      /* card stays hidden */
    }
  }, []);

  useEffect(() => {
    load();
    // Back from Calendly: show the outcome once, then tidy the address bar.
    const q = new URLSearchParams(window.location.search).get("calendly");
    if (q && CALENDLY_RESULT[q]) {
      setResult(CALENDLY_RESULT[q]);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [load]);

  const disconnect = async () => {
    if (!window.confirm("Disconnect Calendly? Bookings made directly on your calendar will stop showing here.")) return;
    setBusy(true);
    try {
      await fetch("/api/therapist/calendly", { method: "DELETE" });
      await load();
      setResult(null);
    } finally {
      setBusy(false);
    }
  };

  if (!state?.available && !result) return null;

  return (
    <div className={`${CARD} px-6 py-5 sm:px-8`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <h2 className={`${display.className} text-lg font-semibold text-[#1e2d2a]`}>Connect your Calendly</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#5c6e6a]">
            {state?.connected
              ? "Connected. Every session booked on your calendar, even from a saved or shared link, is checked against the member's paid plan."
              : "One click, free. Then every session booked on your calendar is checked against the member's paid plan, so you know which ones are paid for."}
          </p>
        </div>
        {state?.connected ? (
          <button
            type="button"
            disabled={busy}
            onClick={disconnect}
            className="rounded-full px-4 py-2 text-sm font-semibold text-[#5c6e6a] ring-1 ring-emerald-900/10 hover:bg-emerald-50 disabled:opacity-60"
          >
            Disconnect
          </button>
        ) : (
          state?.available && (
            <a
              href="/api/therapist/calendly/connect"
              className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Connect Calendly
            </a>
          )
        )}
      </div>
      {result && (
        <p className={`mt-3 rounded-xl px-4 py-2.5 text-sm ${result.ok ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
          {result.text}
        </p>
      )}
    </div>
  );
}

const COVERAGE = {
  covered: { label: "Paid", cls: "bg-emerald-50 text-emerald-700" },
  not_covered: { label: "Not paid for", cls: "bg-red-50 text-red-700" },
  outside: { label: "Not from Reliefy", cls: "bg-slate-100 text-slate-600" },
};

/** Upcoming and recent sessions on the therapist's calendar, with whether each is paid for. */
function BookedSessionsCard() {
  const [rows, setRows] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/therapist/sessions")
      .then((r) => (r.ok ? r.json() : { sessions: [] }))
      .then((j) => !cancelled && setRows(j.sessions || []))
      .catch(() => !cancelled && setRows([]));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!rows?.length) return null;
  const unpaid = rows.filter((r) => r.coverage === "not_covered").length;

  return (
    <div className={`${CARD} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900/5 px-6 py-4 sm:px-8">
        <h2 className={`${display.className} text-lg font-semibold text-[#1e2d2a]`}>Booked sessions</h2>
        {unpaid > 0 && (
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
            {unpaid} not paid for
          </span>
        )}
      </div>
      {unpaid > 0 && (
        <p className="border-b border-emerald-900/5 bg-red-50/40 px-6 py-3 text-xs leading-relaxed text-red-800 sm:px-8">
          &ldquo;Not paid for&rdquo; means a member booked with no paid session left. We&apos;ve emailed them to add one or
          cancel. Whether to hold the time is up to you.
        </p>
      )}
      <ul className="divide-y divide-emerald-900/5">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 sm:px-8">
            <div>
              <p className="text-sm font-medium text-[#1e2d2a]">{r.name}</p>
              <p className="text-xs text-[#5c6e6a]/70">
                {r.startTime
                  ? new Date(r.startTime).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
                  : "Time not known"}
              </p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${COVERAGE[r.coverage].cls}`}>{COVERAGE[r.coverage].label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SessionSetupPanel({ calendly, onEdit }) {
  const ready = Boolean(calendly);
  return (
    <div className={`${CARD} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900/5 px-6 py-4 sm:px-8">
        <h2 className={`${display.className} text-lg font-semibold text-[#1e2d2a]`}>How your sessions work</h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            ready ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
          }`}
        >
          {ready ? "Booking link connected" : "Booking link missing"}
        </span>
      </div>
      <div className="px-6 py-6 sm:px-8">
        <p className="text-sm leading-relaxed text-[#5c6e6a]">
          Members pay on Reliefy, then pick a time on your Calendly. Calendly creates a private Google Meet link for each
          session and emails it to both of you. Your Google Calendar shows every booking. All of this is free.
        </p>
        <ol className="mt-6 space-y-4">
          {SETUP_STEPS.map((step, i) => {
            const done = i === SETUP_STEPS.length - 1 && ready;
            return (
              <li key={step.title} className="flex gap-4">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    done ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#1e2d2a]">{step.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#5c6e6a]/80">{step.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl bg-emerald-50/60 px-4 py-3">
          <p className="flex-1 break-all text-sm text-[#1e2d2a]">
            {ready ? calendly : "Members can't pick a time with you until you add your Calendly link."}
          </p>
          <button
            type="button"
            onClick={onEdit}
            className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {ready ? "Change link" : "Add your link"}
          </button>
        </div>
      </div>
    </div>
  );
}

function VerificationCard({ profile, onUpdated }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const type = licenceType(profile?.licenseType);
  const verified = profile?.status === "approved" && profile?.licenseVerifiedAt;

  const upload = async (file) => {
    if (!file) return;
    setMsg("");
    if (!CERTIFICATE_MIME_TYPES.includes(file.type)) return setMsg("Upload a PDF, JPG, PNG or WEBP file.");
    if (file.size > CERTIFICATE_MAX_BYTES) return setMsg("The file is over 3 MB. Please upload a smaller scan.");
    if (
      profile?.status === "approved" &&
      !window.confirm("We'll check your new certificate again. Your profile stays live and members can keep booking you meanwhile. Continue?")
    ) {
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        r.readAsDataURL(file);
      });
      const res = await fetch("/api/therapist/me/certificate", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl, fileName: file.name }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return setMsg(json.error || "Upload failed. Please try again.");
      onUpdated(json);
      setMsg("Certificate uploaded. We'll review it and email you.");
    } catch {
      setMsg("Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`${CARD} mb-5 px-6 py-5 sm:px-8`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={`${display.className} text-base font-semibold text-[#1e2d2a]`}>Credential verification</h3>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            verified ? "bg-emerald-50 text-emerald-700" : profile?.status === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
          }`}
        >
          {verified ? "Licence verified" : profile?.status === "rejected" ? "Changes needed" : "Under review"}
        </span>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-[#5c6e6a]/70">Qualification</dt>
          <dd className="text-[#1e2d2a]">{type ? type.label : <span className="text-amber-700">Not set — edit your profile</span>}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#5c6e6a]/70">{type?.numberLabel || "Licence"}</dt>
          <dd className="text-[#1e2d2a]">
            {profile?.license || "—"}
            {profile?.licenseIssuer ? ` · ${profile.licenseIssuer}` : ""}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#5c6e6a]/70">Certificate</dt>
          <dd className="text-[#1e2d2a]">
            {profile?.certificateUploadedAt
              ? `Uploaded ${new Date(profile.certificateUploadedAt).toLocaleDateString("en-IN")}`
              : <span className="text-amber-700">Not uploaded</span>}
          </dd>
        </div>
      </dl>
      <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-700/30 hover:bg-emerald-50">
        {busy ? "Uploading…" : profile?.certificateUploadedAt ? "Replace certificate" : "Upload certificate"}
        <input
          type="file"
          className="hidden"
          disabled={busy}
          accept={CERTIFICATE_MIME_TYPES.join(",")}
          onChange={(e) => {
            upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <p className="mt-2 text-xs text-[#5c6e6a]/70">
        {msg || "PDF or photo, up to 3 MB. Only the Reliefy team can see it."}
      </p>
    </div>
  );
}

/* ───────────── Overview (dashboard home) ───────────── */

const WEEKDAY_ORDER = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function OvIcon({ d, className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {d}
    </svg>
  );
}

function ReadinessRing({ pct }) {
  const size = 132;
  const r = size / 2 - 10;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(36,56,46,0.10)" strokeWidth="10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#24382e"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 800ms cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`${display.className} text-3xl text-[#1f2d27]`}>{pct}%</span>
        <span className="text-[11px] text-[#5f6f68]">ready</span>
      </div>
    </div>
  );
}

function MiniCalendar({ availability }) {
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const openDays = new Set((availability || []).map((a) => a.day));
  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const isToday = (d) => offset === 0 && d === now.getDate();
  const isOpen = (d) => openDays.has(WEEKDAY_ORDER[new Date(first.getFullYear(), first.getMonth(), d).getDay()]);

  return (
    <div className={`${CARD_V2} p-5`}>
      <div className="flex items-center justify-between">
        <p className={`${display.className} text-lg text-[#1f2d27]`}>
          {first.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </p>
        <div className="flex gap-1.5">
          <button onClick={() => setOffset((o) => o - 1)} aria-label="Previous month" className="flex h-8 w-8 items-center justify-center rounded-full ring-1 ring-[#24382e]/15 hover:bg-[#f6f4ee]">‹</button>
          <button onClick={() => setOffset((o) => o + 1)} aria-label="Next month" className="flex h-8 w-8 items-center justify-center rounded-full ring-1 ring-[#24382e]/15 hover:bg-[#f6f4ee]">›</button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-y-1.5 text-center text-xs">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="pb-1 font-medium text-[#5f6f68]">{d}</span>
        ))}
        {cells.map((d, i) =>
          d ? (
            <span
              key={i}
              className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${
                isToday(d)
                  ? "bg-[#ec8a4b] font-semibold text-white"
                  : isOpen(d)
                    ? "bg-[#e7efe0] font-medium text-[#24382e]"
                    : "text-[#5f6f68]/70"
              }`}
            >
              {d}
            </span>
          ) : (
            <span key={i} />
          )
        )}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-[#5f6f68]">
        <span className="h-3 w-3 rounded-full bg-[#e7efe0]" /> Days you&apos;re available
      </p>
    </div>
  );
}

function OvTile({ bg, title, icon, value, sub, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex min-h-[170px] flex-col overflow-hidden rounded-[28px] p-5 text-left text-white transition hover:-translate-y-0.5 hover:shadow-xl ${bg}`}
    >
      <div className="flex w-full items-center justify-between">
        <span className="text-sm font-semibold">{title}</span>
        <span className="opacity-80">{icon}</span>
      </div>
      <span className="mt-auto flex w-full items-end justify-between gap-3">
        <span>
          <span className={`${display.className} block text-[2.5rem] leading-none`}>{value}</span>
          <span className="mt-1 block text-xs text-white/80">{sub}</span>
        </span>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#24382e] transition group-hover:scale-105">
          <OvIcon className="h-4 w-4" d={<path d="M5 12h14M13 6l6 6-6 6" />} />
        </span>
      </span>
    </button>
  );
}

function TherapistOverview({ profile, approved, onEdit, goTo }) {
  const [bookings, setBookings] = useState(null);
  const [earnings, setEarnings] = useState(null);

  useEffect(() => {
    if (!approved) {
      setBookings([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const [b, e] = await Promise.all([fetch("/api/therapist/bookings"), fetch("/api/therapist/earnings")]);
        const bj = b.ok ? await b.json() : { bookings: [] };
        const ej = e.ok ? await e.json() : null;
        if (!cancelled) {
          setBookings(bj.bookings || []);
          setEarnings(ej);
        }
      } catch {
        if (!cancelled) setBookings([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [approved]);

  const list = bookings || [];
  const active = list.filter((b) => b.status !== "cancelled" && b.sessionsUsed < b.sessionsTotal).length;
  const sessionsDone = list.reduce((n, b) => n + (b.sessionsUsed || 0), 0);
  const needNotes = list.filter((b) => (b.sessionsUsed || 0) > (b.notes?.length || 0));

  const checks = [
    { label: "Profile photo", done: Boolean(profile?.photo), action: onEdit },
    { label: "Short bio", done: Boolean(profile?.bio), action: onEdit },
    { label: "Specialties", done: (profile?.specialties?.length || 0) > 0, action: onEdit },
    { label: "Weekly availability", done: (profile?.availability?.length || 0) > 0, action: onEdit },
    { label: "Booking link (Calendly + Meet)", done: Boolean(profile?.calendly), action: () => goTo("schedule") },
    { label: "Licence verified", done: Boolean(profile?.licenseVerifiedAt) && approved, action: () => goTo("profile") },
  ];
  const pct = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);
  const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className={`${CARD_V2} bg-gradient-to-br from-[#e7efe0] via-[#eef3e8] to-[#f6f4ee] p-6 lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-sm">
              <p className="inline-flex rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-[#24382e]">Practice readiness</p>
              <h2 className={`${display.className} mt-3 text-[1.8rem] leading-tight text-[#1f2d27]`}>
                {pct === 100 ? "You're all set for members." : "A few steps to a profile members trust."}
              </h2>
              <p className="mt-2 text-sm text-[#5f6f68]">Complete profiles get chosen more often.</p>
            </div>
            <ReadinessRing pct={pct} />
          </div>
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {checks.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={c.action}
                className="flex items-center gap-3 rounded-2xl bg-white/75 px-4 py-3 text-left text-sm transition hover:bg-white"
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${c.done ? "bg-[#9cb88a] text-white" : "bg-[#ec8a4b]/15 text-[#c96a2c]"}`}>
                  {c.done ? <OvIcon className="h-3.5 w-3.5" d={<path d="M20 6 9 17l-5-5" />} /> : "!"}
                </span>
                <span className={c.done ? "text-[#5f6f68]" : "font-medium text-[#1f2d27]"}>{c.label}</span>
              </button>
            ))}
          </div>
        </div>
        <MiniCalendar availability={profile?.availability} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <OvTile
          bg="bg-[#8fae7d]"
          title="Active members"
          value={bookings === null ? "…" : active}
          sub="with sessions left"
          onClick={() => goTo("clients")}
          icon={<OvIcon d={<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></>} />}
        />
        <OvTile
          bg="bg-[#ec8a4b]"
          title="Sessions held"
          value={bookings === null ? "…" : sessionsDone}
          sub="all time"
          onClick={() => goTo("clients")}
          icon={<OvIcon d={<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>} />}
        />
        <OvTile
          bg="bg-[#8d82df]"
          title="Due to you"
          value={earnings ? inr(earnings.due) : "₹0"}
          sub={
            earnings && earnings.hasPayoutDetails === false
              ? "Add your payout details →"
              : earnings
                ? `${inr(earnings.paidOut)} paid out so far`
                : "after your first member"
          }
          onClick={() => goTo("earnings")}
          icon={<OvIcon d={<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />} />}
        />
        <OvTile
          bg="bg-[#4a3a2c]"
          title="Notes to write"
          value={bookings === null ? "…" : needNotes.length}
          sub={needNotes.length ? "members waiting for a summary" : "you're all caught up"}
          onClick={() => goTo("clients")}
          icon={<OvIcon d={<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>} />}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className={`${CARD_V2} p-6 lg:col-span-2`}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className={`${display.className} text-xl text-[#1f2d27]`}>Your members</h3>
            <button onClick={() => goTo("clients")} className="text-sm font-medium text-[#24382e] underline-offset-4 hover:underline">
              See all
            </button>
          </div>
          {!approved ? (
            <p className="rounded-2xl bg-[#f6f4ee] p-5 text-sm text-[#5f6f68]">Members can book you once your profile is approved.</p>
          ) : bookings === null ? (
            <div className="h-24 animate-pulse rounded-2xl bg-[#24382e]/[0.05]" />
          ) : list.length === 0 ? (
            <p className="rounded-2xl bg-[#f6f4ee] p-5 text-sm text-[#5f6f68]">
              No members yet. Make sure your booking link is set, so members can pick a time once they pay.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {list.slice(0, 5).map((b) => {
                const owesNote = (b.sessionsUsed || 0) > (b.notes?.length || 0);
                return (
                  <li key={b.id} className="flex items-center gap-4 rounded-2xl bg-[#f6f4ee] px-4 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#24382e] text-sm font-semibold text-white">
                      {String(b.client).charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-[#1f2d27]">{b.client}</span>
                      <span className="block text-xs text-[#5f6f68]">
                        {b.planName} · {b.sessionsUsed}/{b.sessionsTotal} sessions
                      </span>
                    </span>
                    {owesNote ? (
                      <button onClick={() => goTo("clients")} className="rounded-full bg-[#ec8a4b] px-3 py-1.5 text-xs font-semibold text-white">
                        Write note
                      </button>
                    ) : (
                      <span className="rounded-full bg-white px-3 py-1 text-xs text-[#5f6f68]">Up to date</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={`${CARD_V2} p-6`}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className={`${display.className} text-xl text-[#1f2d27]`}>Weekly hours</h3>
            <button onClick={onEdit} className="text-sm font-medium text-[#24382e] underline-offset-4 hover:underline">
              Edit
            </button>
          </div>
          {profile?.availability?.length ? (
            <ul className="space-y-2">
              {[...profile.availability]
                .sort((a, z) => ((WEEKDAY_ORDER.indexOf(a.day) + 6) % 7) - ((WEEKDAY_ORDER.indexOf(z.day) + 6) % 7))
                .map((slot) => (
                  <li key={slot.day} className="flex items-center gap-3 rounded-xl bg-[#f6f4ee] px-4 py-2.5 text-sm">
                    <span className="h-2 w-2 rounded-full bg-[#9cb88a]" />
                    <span className="font-medium text-[#1f2d27]">{slot.day}</span>
                    <span className="ml-auto text-xs text-[#5f6f68]">
                      {slot.startTime} – {slot.endTime}
                    </span>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-[#f6f4ee] p-5 text-sm text-[#5f6f68]">Add the days and hours you take sessions.</p>
          )}
        </div>
      </div>
    </div>
  );
}

const CARD_V2 = "rounded-[28px] bg-white shadow-[0_1px_2px_rgba(31,45,39,0.04),0_8px_24px_-12px_rgba(31,45,39,0.08)]";

export default function TherapistDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  // Back from connecting Calendly: open the Sessions tab, where the result is shown.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("calendly")) setActiveTab("schedule");
  }, []);

  const todayStr = useMemo(() => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/therapist-signin");
    // A member account, or a session signed out by a password reset, can't use this page.
    if (status === "authenticated" && session?.user?.role !== "therapist") router.push("/therapist-signin");
  }, [status, session, router]);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/therapist/me");
      if (res.status === 401) {
        await signOut({ callbackUrl: "/therapist-signin" });
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") fetchProfile();
  }, [status, fetchProfile]);

  const startEdit = () => {
    setForm({
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      phone: profile?.phone || "",
      country: profile?.country || "",
      countryOther: profile?.countryOther || "",
      license: profile?.license || "",
      licenseType: profile?.licenseType || "",
      licenseIssuer: profile?.licenseIssuer || "",
      yearsOfExperience: profile?.yearsOfExperience ?? "",
      therapyTypes: profile?.therapyTypes || [],
      specialties: profile?.specialties || [],
      clientFocus: profile?.clientFocus || [],
      language: profile?.language || "",
      languageOther: profile?.languageOther || "",
      calendly: profile?.calendly || "",
      bio: profile?.bio || "",
      photo: profile?.photo || "",
      availability: profile?.availability?.length
        ? WEEKDAYS.map((day) => {
            const existing = profile.availability.find((a) => a.day === day);
            return existing
              ? { ...existing, enabled: true }
              : { day, enabled: false, startTime: "09:00", endTime: "17:00" };
          })
        : WEEKDAYS.map((day) => ({
            day,
            enabled: false,
            startTime: "09:00",
            endTime: "17:00",
          })),
    });
    setEditing(true);
    setActiveTab("profile");
    setSaveMsg("");
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMsg("");
    try {
      const payload = {
        ...form,
        // Older profiles may not have picked a type yet; don't block other edits on it.
        licenseType: form.licenseType || undefined,
        yearsOfExperience: form.yearsOfExperience
          ? Number(form.yearsOfExperience)
          : undefined,
        availability: form.availability
          .filter((s) => s.enabled)
          .map(({ day, startTime, endTime }) => ({ day, startTime, endTime })),
      };
      const res = await fetch("/api/therapist/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setEditing(false);
        setSaveMsg("Profile updated successfully!");
        setTimeout(() => setSaveMsg(""), 3000);
      } else {
        const err = await res.json().catch(() => ({}));
        setSaveMsg(err.error || "Failed to save. Please try again.");
      }
    } catch {
      setSaveMsg("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const setField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  if (status === "loading" || (status === "authenticated" && loading)) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#e9eee6]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#24382e]/10 border-t-[#24382e]" />
          <p className="text-sm text-[#5f6f68]">Loading your dashboard…</p>
        </div>
      </main>
    );
  }

  if (!session) return null;

  const therapistName = session.user?.name || "Therapist";
  // Status from the database (the login token can be out of date after a review).
  const reviewStatus = profile?.status || session.user?.therapistStatus;
  const isPending = reviewStatus === "pending";
  const isRejected = reviewStatus === "rejected";
  const initial = (therapistName.charAt(0) || "T").toUpperCase();
  const avatarUrl = profile?.photo || session.user?.image;
  const firstName = therapistName.split(" ")[0];


  const approved = reviewStatus === "approved";
  const goTo = (tab) => {
    setActiveTab(tab);
    if (tab !== "profile") setEditing(false);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const TABS = [
    { id: "overview", label: "Home", icon: <OvIcon d={<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>} /> },
    { id: "clients", label: "Members", icon: <OvIcon d={<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>} /> },
    { id: "schedule", label: "Sessions", icon: <OvIcon d={<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>} /> },
    { id: "earnings", label: "Earnings", icon: <OvIcon d={<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />} /> },
    { id: "profile", label: "Profile", icon: <OvIcon d={<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>} /> },
  ];

  return (
    <main className="min-h-[100dvh] bg-[#e9eee6] lg:p-4">
      <div className="mx-auto flex max-w-[1400px] gap-4">
        {/* Side rail */}
        <aside className="sticky top-4 hidden h-[calc(100dvh-2rem)] w-[88px] shrink-0 flex-col items-center rounded-[28px] bg-[#24382e] py-6 text-white lg:flex">
          <Link href="/" aria-label="Reliefy home" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#c9dcb9]">
            <OvIcon className="h-6 w-6" d={<><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></>} />
          </Link>
          <nav className="mt-10 flex flex-col items-center gap-2" aria-label="Dashboard sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => goTo(tab.id)}
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={`flex w-[68px] flex-col items-center gap-1 rounded-2xl py-2.5 transition ${
                  activeTab === tab.id ? "bg-[#c9dcb9] text-[#24382e]" : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                {tab.icon}
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            title="Sign out"
            aria-label="Sign out"
            className="mt-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <OvIcon d={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>} />
          </button>
        </aside>

        <div className="min-w-0 flex-1 bg-[#fbfaf7] px-4 pb-16 pt-5 sm:px-6 lg:rounded-[32px] lg:px-10 lg:pt-9">
          {/* Mobile: top bar + tabs */}
          <div className="mb-5 lg:hidden">
            <div className="flex items-center justify-between">
              <Link href="/" className={`${display.className} text-xl font-semibold text-[#24382e]`}>Reliefy</Link>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="rounded-full px-3 py-1.5 text-sm text-[#5f6f68] hover:bg-[#e7efe0]">
                Sign out
              </button>
            </div>
            <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => goTo(tab.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
                    activeTab === tab.id ? "bg-[#24382e] text-white" : "bg-white text-[#5f6f68]"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Greeting */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className={`${display.className} text-[2rem] leading-tight text-[#1f2d27] sm:text-[2.6rem]`}>
                {firstName ? `Hi, ${firstName}` : "Hi there"} <span aria-hidden>🌿</span>
              </h1>
              <p className="mt-1 text-[#5f6f68]">{todayStr} · Here&apos;s your practice today.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={startEdit}
                className="rounded-full bg-[#24382e] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1a2a22]"
              >
                Edit profile
              </button>
              <ProfileMenu name={therapistName} email={profile?.email || session.user?.email} avatarUrl={avatarUrl} />
            </div>
          </header>

          <div className="mt-7">
            {isPending && (
              <div className="mb-5 flex items-start gap-4 rounded-[24px] bg-amber-50 px-6 py-5 ring-1 ring-amber-200/70">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <OvIcon d={<><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-amber-900">Application under review</p>
                  <p className="mt-1 text-sm leading-relaxed text-amber-800/80">
                    We&apos;re checking your credentials against the official register. You&apos;ll get an email once you&apos;re approved.
                    {!profile?.certificateUploadedAt && " Upload your certificate in the Profile tab so we can verify you."}
                  </p>
                </div>
              </div>
            )}

            {isRejected && (
              <div className="mb-5 rounded-[24px] bg-red-50 px-6 py-5 ring-1 ring-red-200/70">
                <p className="text-sm font-semibold text-red-900">We couldn&apos;t verify your profile yet</p>
                {profile?.reviewNote && <p className="mt-1 text-sm leading-relaxed text-red-800/80">{profile.reviewNote}</p>}
                <p className="mt-1 text-sm text-red-800/80">Update your details or certificate in the Profile tab and we&apos;ll review it again.</p>
              </div>
            )}

            <AnimatePresence>
              {saveMsg && !editing && (
                <motion.div
                  initial={{ opacity: 0, y: -12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.97 }}
                  className="mb-5 flex items-center gap-3 rounded-[24px] bg-[#e7efe0] px-6 py-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#9cb88a] text-white">
                    <OvIcon className="h-4 w-4" d={<path d="M20 6 9 17l-5-5" />} />
                  </span>
                  <p className="text-sm font-medium text-[#24382e]">{saveMsg}</p>
                </motion.div>
              )}
            </AnimatePresence>

          <AnimatePresence mode="wait">
            {/* ===== OVERVIEW TAB ===== */}
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <TherapistOverview profile={profile} approved={approved} onEdit={startEdit} goTo={goTo} />
              </motion.div>
            )}

            {/* ===== EARNINGS TAB ===== */}
            {activeTab === "earnings" && (
              <motion.div
                key="earnings"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <EarningsPanel approved={approved} reviewStatus={reviewStatus} />
              </motion.div>
            )}

            {/* ===== PROFILE TAB ===== */}
            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <VerificationCard profile={profile} onUpdated={setProfile} />
                <div className="rounded-[28px] bg-white shadow-[0_1px_2px_rgba(31,45,39,0.04),0_8px_24px_-12px_rgba(31,45,39,0.08)] overflow-hidden">
                  {/* Profile header bar */}
                  <div className="flex items-center justify-between border-b border-emerald-900/5 px-6 py-4 sm:px-8">
                    <h2 className={`${display.className} text-lg font-semibold text-[#1e2d2a]`}>
                      {editing ? "Edit Profile" : "Your Profile"}
                    </h2>
                    {!editing && (
                      <button
                        onClick={startEdit}
                        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-900/15 transition-all duration-200 hover:shadow-lg hover:from-emerald-700 hover:to-teal-700"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        Edit
                      </button>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    {editing ? (
                      <motion.div
                        key="edit"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="px-6 py-8 sm:px-8"
                      >
                        {/* Photo */}
                        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800/50">
                          Profile photo
                        </p>
                        <div className="mb-8 flex items-center gap-5">
                          {form.photo ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={form.photo}
                              alt="Profile"
                              className="h-20 w-20 rounded-2xl border-2 border-emerald-100 object-cover shadow-md"
                            />
                          ) : (
                            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 text-2xl font-bold text-emerald-700">
                              {initial}
                            </div>
                          )}
                          <div>
                            <label className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-white border border-emerald-200/50 px-4 py-2 text-xs font-semibold text-emerald-700 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
                              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                              Upload photo
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  if (file.size > 500_000) {
                                    setSaveMsg("Photo must be under 500 KB.");
                                    return;
                                  }
                                  const reader = new FileReader();
                                  reader.onload = () => setField("photo", reader.result);
                                  reader.readAsDataURL(file);
                                }}
                              />
                            </label>
                            <p className="mt-2 text-[10px] text-[#5c6e6a]/50">
                              Max 500 KB &middot; JPG, PNG
                            </p>
                          </div>
                        </div>

                        {/* Personal */}
                        <div className="mb-3 h-px bg-gradient-to-r from-emerald-200/40 via-emerald-100/20 to-transparent" />
                        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800/50">
                          Personal information
                        </p>
                        <div className="mb-8 grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              First name
                            </label>
                            <input
                              className={inputClass}
                              value={form.firstName}
                              onChange={(e) => setField("firstName", e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              Last name
                            </label>
                            <input
                              className={inputClass}
                              value={form.lastName}
                              onChange={(e) => setField("lastName", e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              Phone
                            </label>
                            <input
                              className={inputClass}
                              value={form.phone}
                              onChange={(e) => setField("phone", e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              Country
                            </label>
                            <select
                              className={inputClass}
                              value={form.country}
                              onChange={(e) => setField("country", e.target.value)}
                            >
                              <option value="">Select</option>
                              {COUNTRY_OPTIONS.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Professional */}
                        <div className="mb-3 h-px bg-gradient-to-r from-emerald-200/40 via-emerald-100/20 to-transparent" />
                        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800/50">
                          Professional details
                        </p>
                        <div className="mb-5 grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              Qualification
                            </label>
                            <select
                              className={inputClass}
                              value={form.licenseType}
                              onChange={(e) => setField("licenseType", e.target.value)}
                            >
                              <option value="">Select…</option>
                              {LICENCE_TYPES.map((t) => (
                                <option key={t.id} value={t.id}>{t.label}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              {licenceType(form.licenseType)?.numberLabel || "License number"}
                            </label>
                            <input
                              className={inputClass}
                              value={form.license}
                              onChange={(e) => setField("license", e.target.value)}
                            />
                          </div>
                          {licenceType(form.licenseType)?.issuerLabel && (
                            <div>
                              <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                                {licenceType(form.licenseType).issuerLabel}
                              </label>
                              <input
                                className={inputClass}
                                value={form.licenseIssuer}
                                onChange={(e) => setField("licenseIssuer", e.target.value)}
                              />
                            </div>
                          )}
                          <p className="text-xs text-amber-700 sm:col-span-2">
                            Changing your qualification details sends your profile back for review.
                          </p>
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              Years of experience
                            </label>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              className={inputClass}
                              value={form.yearsOfExperience}
                              onChange={(e) =>
                                setField("yearsOfExperience", e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div className="mb-5">
                          <label className="mb-2.5 block text-xs font-medium text-[#1e2d2a]/70">
                            Therapy types
                          </label>
                          <CheckboxGroup
                            options={THERAPY_TYPES}
                            value={form.therapyTypes}
                            onChange={(v) => setField("therapyTypes", v)}
                          />
                        </div>
                        <div className="mb-5">
                          <label className="mb-2.5 block text-xs font-medium text-[#1e2d2a]/70">
                            Specialties
                          </label>
                          <CheckboxGroup
                            options={SPECIALTIES}
                            value={form.specialties}
                            onChange={(v) => setField("specialties", v)}
                          />
                        </div>
                        <div className="mb-5">
                          <label className="mb-2.5 block text-xs font-medium text-[#1e2d2a]/70">
                            Works with
                          </label>
                          <CheckboxGroup
                            options={CLIENT_FOCUS}
                            value={form.clientFocus}
                            onChange={(v) => setField("clientFocus", v)}
                          />
                        </div>

                        <div className="mb-8 grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              Primary language
                            </label>
                            <select
                              className={inputClass}
                              value={form.language}
                              onChange={(e) => setField("language", e.target.value)}
                            >
                              <option value="">Select</option>
                              {LANGUAGE_OPTIONS.map((l) => (
                                <option key={l} value={l}>
                                  {l}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#1e2d2a]/70">
                              Booking link
                            </label>
                            <input
                              type="url"
                              className={inputClass}
                              placeholder="https://calendly.com/..."
                              value={form.calendly}
                              onChange={(e) => setField("calendly", e.target.value)}
                            />
                          </div>
                        </div>

                        {/* Availability */}
                        <div className="mb-3 h-px bg-gradient-to-r from-emerald-200/40 via-emerald-100/20 to-transparent" />
                        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800/50">
                          Availability
                        </p>
                        <div className="mb-8">
                          <AvailabilityEditor
                            value={form.availability}
                            onChange={(v) => setField("availability", v)}
                          />
                        </div>

                        {/* Bio */}
                        <div className="mb-3 h-px bg-gradient-to-r from-emerald-200/40 via-emerald-100/20 to-transparent" />
                        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800/50">
                          About you
                        </p>
                        <textarea
                          rows={5}
                          className={`${inputClass} resize-none`}
                          placeholder="Write a short professional bio..."
                          value={form.bio}
                          onChange={(e) => setField("bio", e.target.value)}
                        />

                        {/* Save error */}
                        {saveMsg && (
                          <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200/50 px-4 py-3">
                            <svg className="h-4 w-4 shrink-0 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                            <p className="text-sm text-red-700">{saveMsg}</p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(false);
                              setSaveMsg("");
                            }}
                            className="rounded-full border-2 border-emerald-900/8 bg-white px-7 py-2.5 text-sm font-semibold text-[#3d4f4c] transition-all duration-200 hover:border-emerald-300/50 hover:bg-emerald-50/50 hover:shadow-sm"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving}
                            className={`rounded-full px-7 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 ${
                              saving
                                ? "cursor-not-allowed bg-[#5c6e6a]/30 shadow-none"
                                : "bg-gradient-to-r from-emerald-600 to-teal-600 shadow-emerald-900/15 hover:from-emerald-700 hover:to-teal-700 hover:shadow-xl"
                            }`}
                          >
                            {saving ? (
                              <span className="inline-flex items-center gap-2">
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                Saving…
                              </span>
                            ) : (
                              "Save Changes"
                            )}
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="view"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="px-6 py-6 sm:px-8"
                      >
                        {profile ? (
                          <>
                            {/* Profile hero */}
                            <div className="mb-6 flex flex-col items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-50/80 via-teal-50/40 to-sky-50/30 border border-emerald-100/50 px-6 py-8 sm:flex-row sm:items-center sm:gap-6">
                              {profile.photo ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={profile.photo}
                                  alt={`${profile.firstName} ${profile.lastName}`}
                                  className="h-24 w-24 shrink-0 rounded-2xl border-[3px] border-white object-cover shadow-lg"
                                />
                              ) : (
                                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-3xl font-bold text-white shadow-lg">
                                  {initial}
                                </div>
                              )}
                              <div className="text-center sm:text-left">
                                <h3 className={`${display.className} text-xl font-semibold text-[#1e2d2a]`}>
                                  {profile.firstName} {profile.lastName}
                                </h3>
                                <p className="mt-1 text-sm text-[#5c6e6a]/70">{profile.email}</p>
                                {profile.yearsOfExperience != null && (
                                  <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-emerald-200/40 px-3 py-1 text-xs font-medium text-emerald-700">
                                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" /></svg>
                                    {profile.yearsOfExperience} years experience
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Details grid */}
                            <div className="grid gap-6 sm:grid-cols-2">
                              <div className="space-y-1">
                                <InfoRow
                                  label="Phone"
                                  icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>}
                                >
                                  {profile.phone || <span className="text-[#5c6e6a]/40 italic">Not provided</span>}
                                </InfoRow>
                                <InfoRow
                                  label="Country"
                                  icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>}
                                >
                                  {profile.country || <span className="text-[#5c6e6a]/40 italic">Not specified</span>}
                                </InfoRow>
                              </div>
                              <div className="space-y-1">
                                <InfoRow
                                  label="License"
                                  icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>}
                                >
                                  {profile.license || <span className="text-[#5c6e6a]/40 italic">Not provided</span>}
                                </InfoRow>
                                <InfoRow
                                  label="Language"
                                  icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m5 8 6 6" /><path d="m4 14 6-6 2-3" /><path d="M2 5h12" /><path d="M7 2h1" /><path d="m22 22-5-10-5 10" /><path d="M14 18h6" /></svg>}
                                >
                                  {profile.language || <span className="text-[#5c6e6a]/40 italic">Not specified</span>}
                                </InfoRow>
                              </div>
                            </div>

                            <div className="my-6 h-px bg-gradient-to-r from-emerald-200/30 via-emerald-100/20 to-transparent" />

                            <div className="space-y-4">
                              <div>
                                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800/50">Therapy types</p>
                                <TagList items={profile.therapyTypes} />
                              </div>
                              <div>
                                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800/50">Specialties</p>
                                <TagList items={profile.specialties} />
                              </div>
                              <div>
                                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800/50">Works with</p>
                                <TagList items={profile.clientFocus} />
                              </div>
                            </div>

                            <div className="my-6 h-px bg-gradient-to-r from-emerald-200/30 via-emerald-100/20 to-transparent" />

                            {/* Availability */}
                            <div className="mb-4">
                              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800/50">Availability</p>
                              {profile.availability?.length ? (
                                <div className="grid gap-2 sm:grid-cols-2">
                                  {profile.availability.map((a) => (
                                    <div
                                      key={a.day}
                                      className="flex items-center gap-3 rounded-xl bg-emerald-50/50 border border-emerald-100/50 px-4 py-2.5"
                                    >
                                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                      <span className="text-sm font-medium text-[#1e2d2a]">{a.day}</span>
                                      <span className="ml-auto text-xs text-[#5c6e6a]/50">
                                        {a.startTime} – {a.endTime}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-sm text-[#5c6e6a]/40 italic">No availability set</span>
                              )}
                            </div>

                            {/* Booking link */}
                            {profile.calendly && (
                              <div className="mb-4">
                                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800/50">Booking link</p>
                                <a
                                  href={profile.calendly}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 text-sm text-emerald-700 hover:text-emerald-800 underline-offset-2 hover:underline transition-colors"
                                >
                                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                                  {profile.calendly}
                                </a>
                              </div>
                            )}

                            <div className="my-6 h-px bg-gradient-to-r from-emerald-200/30 via-emerald-100/20 to-transparent" />

                            {/* Bio */}
                            <div>
                              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800/50">About</p>
                              {profile.bio ? (
                                <p className="text-sm leading-relaxed text-[#1e2d2a]/80 whitespace-pre-wrap rounded-xl bg-emerald-50/30 border border-emerald-100/30 px-5 py-4">
                                  {profile.bio}
                                </p>
                              ) : (
                                <span className="text-sm text-[#5c6e6a]/40 italic">No bio added yet</span>
                              )}
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-16">
                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-400">
                              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                            </div>
                            <p className="text-sm font-medium text-[#5c6e6a]/60">
                              Unable to load profile
                            </p>
                            <p className="mt-1 text-xs text-[#5c6e6a]/40">Please try refreshing the page</p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* ===== MEMBERS TAB ===== */}
            {activeTab === "clients" && (
              <motion.div
                key="clients"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <ClientsPanel approved={approved} reviewStatus={reviewStatus} />
              </motion.div>
            )}

            {/* ===== SCHEDULE TAB ===== */}
            {activeTab === "schedule" && (
              <motion.div
                key="schedule"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <div className="space-y-5">
                  <CalendlyConnectCard />
                  <BookedSessionsCard />
                  <SessionSetupPanel calendly={profile?.calendly} onEdit={startEdit} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>
      </div>
    </main>
  );
}
