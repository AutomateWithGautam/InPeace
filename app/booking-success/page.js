"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Script from "next/script";
import Link from "next/link";
import Image from "next/image";
import confetti from "canvas-confetti";
import { signIn, useSession } from "next-auth/react";
import config from "@/config";
import { display } from "@/components/dashboard/ui";
import { bookingHeaders } from "@/lib/bookingToken";
import { formatPlanPrice } from "@/lib/formatCurrency";

const CRISIS_LINE = { name: "Tele-MANAS", number: "14416" }; // India
const HELPLINE_URL = "https://findahelpline.com"; // everywhere else

// One-time payments usually settle in seconds; a monthly plan waits for the bank to
// approve the mandate, which can take several minutes.
const POLL = {
  order: { every: 4000, tries: 20 },
  mandate: { every: 8000, tries: 112 }, // ~15 minutes
};

const Check = ({ className = "h-3.5 w-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

function maskEmail(email) {
  if (!email) return "";
  const [name, domain] = email.split("@");
  if (!domain) return email;
  return `${name.slice(0, 2)}${"•".repeat(Math.max(name.length - 2, 1))}@${domain}`;
}

function celebrate() {
  const colors = ["#24382e", "#6e8f5e", "#9cb88a", "#cfe0c3", "#f2c46d"];
  const base = { startVelocity: 28, spread: 300, ticks: 80, zIndex: 100, colors };
  confetti({ ...base, particleCount: 45, origin: { x: 0.3, y: 0.35 } });
  confetti({ ...base, particleCount: 45, origin: { x: 0.7, y: 0.35 } });
}

/** Paid → Pick a time → Join on Google Meet. `at` is the index of the current step. */
function Tracker({ at }) {
  const steps = ["Paid", "Pick a time", "Join on Google Meet"];
  return (
    <ol className="flex items-start" aria-label="Your progress">
      {steps.map((label, i) => {
        const done = i < at;
        const current = i === at;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && (
              <span
                className={`absolute right-1/2 top-[15px] h-[2px] w-full -translate-x-[18px] ${done || current ? "bg-[#6e8f5e]" : "bg-[#24382e]/10"}`}
                aria-hidden
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-semibold ${
                done ? "bg-[#6e8f5e] text-white" : current ? "bg-[#24382e] text-white ring-4 ring-[#24382e]/10" : "bg-[#eceee8] text-[#5f6f68]"
              }`}
            >
              {done ? <Check /> : i + 1}
            </span>
            <span
              className={`mt-2 px-1 text-[12px] leading-tight sm:text-[13px] ${current ? "font-semibold text-[#1f2d27]" : "text-[#5f6f68]"}`}
              aria-current={current ? "step" : undefined}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Card({ children, className = "", delay = 0 }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-[28px] bg-white p-6 ring-1 ring-[#24382e]/[0.06] shadow-[0_18px_40px_-24px_rgba(26,43,40,0.35)] sm:p-8 ${className}`}
    >
      {children}
    </motion.section>
  );
}

/**
 * Opens the dashboard. Signed in already: a plain link. Otherwise we email a sign-in
 * link to the address they paid with (no automatic sign-in from a payment page).
 */
function DashboardButton({ email, primary = false }) {
  const { status, data: session } = useSession();
  const [state, setState] = useState("idle"); // idle | sending | sent | error
  const cls = primary
    ? "bg-[#24382e] text-white hover:bg-[#2f4a3c]"
    : "bg-[#f2f5f1] text-[#1f2d27] ring-1 ring-[#24382e]/10 hover:bg-[#e7efe0]";

  if (status === "authenticated" && (!email || session?.user?.email?.toLowerCase() === email.toLowerCase())) {
    return (
      <Link href="/dashboard" className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition sm:w-auto ${cls}`}>
        Open my dashboard
      </Link>
    );
  }

  if (state === "sent") {
    return (
      <p className="rounded-2xl bg-[#e7efe0] px-4 py-3 text-[13.5px] leading-snug text-[#24382e]" role="status">
        We&apos;ve emailed a sign-in link to <span className="font-semibold">{maskEmail(email)}</span>. Open it on this
        device to go to your dashboard.
      </p>
    );
  }

  const send = async () => {
    if (!email) {
      window.location.href = "/signin?callbackUrl=/dashboard";
      return;
    }
    setState("sending");
    try {
      const res = await signIn("email", { email, redirect: false, callbackUrl: "/dashboard" });
      setState(res?.error ? "error" : "sent");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="w-full sm:w-auto">
      <button
        type="button"
        onClick={send}
        disabled={state === "sending"}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition disabled:opacity-60 sm:w-auto ${cls}`}
      >
        {state === "sending" ? "Sending sign-in link…" : "Open my dashboard"}
      </button>
      {state === "error" && (
        <p className="mt-2 text-[12.5px] text-red-700" role="alert">
          We couldn&apos;t send the link just now.{" "}
          <Link href="/signin?callbackUrl=/dashboard" className="font-semibold underline">
            Sign in here
          </Link>
          .
        </p>
      )}
    </div>
  );
}

function Spinner({ className = "h-9 w-9" }) {
  return <span className={`inline-block animate-spin rounded-full border-[3px] border-[#24382e]/10 border-t-[#24382e] ${className}`} aria-hidden />;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [gaveUp, setGaveUp] = useState(false);
  const [calendlyLoaded, setCalendlyLoaded] = useState(false);
  const [sessionBooked, setSessionBooked] = useState(false);
  // Result of recording the picked time: "conflict" = no paid session was left for it.
  const [scheduleIssue, setScheduleIssue] = useState(null); // null | "conflict" | "error"
  // Callback ref (state, not useRef): the embed mounts after the card-swap animation,
  // later than the state change that shows it, so the effect below must re-run then.
  const [calendlyEl, setCalendlyEl] = useState(null);
  const celebrated = useRef(false);

  const bookingId = searchParams.get("bookingId") || (typeof window !== "undefined" ? sessionStorage.getItem("bookingId") : null);
  const orderId = searchParams.get("order_id");
  const mandatePending = searchParams.get("status") === "pending";
  // Opened from the dashboard to schedule a session that's already paid for.
  const fromDashboard = searchParams.get("from") === "dashboard";

  // Check the payment (Cashfree via verify-order for one-time orders), then load the booking.
  // Repeats while it's still settling, so the page moves on without a reload.
  useEffect(() => {
    if (!bookingId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    let timer;
    let attempts = 0;

    const check = async () => {
      attempts += 1;
      try {
        if (orderId) {
          const verifyRes = await fetch(`/api/cashfree/verify-order?order_id=${encodeURIComponent(orderId)}`);
          if (verifyRes.ok) {
            const v = await verifyRes.json();
            if (!v.paid && v.status !== "ACTIVE" && v.status !== "PENDING") {
              router.replace(`/payment-failed?order_id=${encodeURIComponent(orderId)}&bookingId=${bookingId}&plan=${encodeURIComponent(v.planName || "")}`);
              return;
            }
          }
        }
        const res = await fetch(`/api/bookings/${bookingId}`, { headers: bookingHeaders(bookingId), cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (cancelled) return;
          setBooking(data);
          if (data.paymentStatus === "pending") {
            const poll = data.planType === "advanced" || mandatePending ? POLL.mandate : POLL.order;
            if (attempts < poll.tries) timer = setTimeout(check, poll.every);
            else setGaveUp(true);
          }
        }
      } catch {
        if (!cancelled && attempts < 5) timer = setTimeout(check, 4000);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [bookingId, orderId, mandatePending, router]);

  // Calendly tells the page when a time is picked; that uses one session on the booking.
  useEffect(() => {
    function onMessage(e) {
      if (e.origin !== "https://calendly.com" || e.data?.event !== "calendly.event_scheduled") return;
      setSessionBooked(true);
      if (!bookingId) return;
      const body = JSON.stringify({
        status: "session_booked",
        calendlyEventUrl: e.data?.payload?.event?.uri || "",
        calendlyInviteeUrl: e.data?.payload?.invitee?.uri || "",
      });
      const record = async (tries) => {
        try {
          const res = await fetch(`/api/bookings/${bookingId}`, {
            method: "PATCH",
            headers: bookingHeaders(bookingId, { "Content-Type": "application/json" }),
            body,
          });
          if (res.ok) return setScheduleIssue(null);
          if (res.status === 409) return setScheduleIssue("conflict");
          throw new Error(String(res.status));
        } catch {
          if (tries > 0) return setTimeout(() => record(tries - 1), 3000);
          setScheduleIssue("error");
        }
      };
      record(2);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [bookingId]);

  const therapist = booking?.therapist;
  const isAdvanced = booking?.planType === "advanced";
  const isPaid = booking?.paymentStatus === "paid" && booking?.status !== "cancelled";
  const isFailed = booking?.paymentStatus === "failed";
  // Paid once, but the plan has since ended (cancelled, paused or expired).
  const isEnded = booking?.paymentStatus === "paid" && booking?.status === "cancelled";
  const isPending = booking && !isPaid && !isFailed && !isEnded;
  const sessionsLeft = isPaid ? Math.max((booking.sessionsTotal || 0) - (booking.sessionsUsed || 0), 0) : 0;
  const canPick = isPaid && sessionsLeft > 0 && !sessionBooked;
  const showCalendly = canPick && therapist?.calendly;
  const therapistFirst = therapist?.firstName || "your therapist";
  const fullName = therapist ? `${therapist.firstName} ${therapist.lastName}`.trim() : "";

  useEffect(() => {
    if (isPaid && !fromDashboard && !celebrated.current) {
      celebrated.current = true;
      const t = setTimeout(celebrate, 350);
      return () => clearTimeout(t);
    }
  }, [isPaid, fromDashboard]);

  // Prefilled with the email they paid with, so the invite and Meet link go there.
  const calendlyUrl = (() => {
    if (!therapist?.calendly) return null;
    try {
      const u = new URL(therapist.calendly);
      if (booking?.email) u.searchParams.set("email", booking.email);
      if (booking?.name) u.searchParams.set("name", booking.name);
      // Comes back on Calendly's webhook, so the booking is matched even if the email is changed.
      if (bookingId) {
        u.searchParams.set("utm_source", "reliefy");
        u.searchParams.set("utm_content", bookingId);
      }
      return u.toString();
    } catch {
      return therapist.calendly;
    }
  })();

  // widget.js renders any embed already on the page when it loads; this one mounts after
  // the payment check, which can be later, so start it explicitly once both are ready.
  useEffect(() => {
    const el = calendlyEl;
    const ready = calendlyLoaded || typeof window.Calendly !== "undefined";
    if (!showCalendly || !ready || !el || el.childElementCount > 0) return;
    window.Calendly?.initInlineWidget({ url: calendlyUrl, parentElement: el });
  }, [showCalendly, calendlyLoaded, calendlyUrl, calendlyEl]);

  const trackerAt = sessionBooked || (isPaid && sessionsLeft === 0) ? 2 : 1;

  let body;
  if (loading) {
    body = (
      <Card className="flex flex-col items-center py-14 text-center">
        <Spinner />
        <p className="mt-4 text-sm text-[#5f6f68]">Checking your payment…</p>
      </Card>
    );
  } else if (!booking) {
    // Opened on another device or browser (e.g. after handing off to a UPI app).
    body = (
      <Card className="text-center">
        <h1 className={`${display.className} text-[1.7rem] leading-tight text-[#1f2d27]`}>Let&apos;s find your booking</h1>
        <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-[#5f6f68]">
          We couldn&apos;t open it in this browser. If you&apos;ve paid, sign in with the email you used and you&apos;ll
          find it on your dashboard, ready to pick a time.
        </p>
        <Link href="/signin?callbackUrl=/dashboard" className="mt-6 inline-flex rounded-full bg-[#24382e] px-6 py-3.5 text-sm font-semibold text-white">
          Sign in to continue
        </Link>
      </Card>
    );
  } else if (isFailed) {
    body = (
      <Card className="text-center">
        <h1 className={`${display.className} text-[1.7rem] leading-tight text-[#1f2d27]`}>The payment didn&apos;t go through</h1>
        <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-[#5f6f68]">
          This plan isn&apos;t active because a payment didn&apos;t go through. You can start again whenever
          you&apos;re ready, or email support@reliefy.life if something looks wrong.
        </p>
        <Link href="/#pricing" className="mt-6 inline-flex rounded-full bg-[#24382e] px-6 py-3.5 text-sm font-semibold text-white">
          See plans
        </Link>
      </Card>
    );
  } else if (isEnded) {
    body = (
      <Card className="text-center">
        <h1 className={`${display.className} text-[1.7rem] leading-tight text-[#1f2d27]`}>This plan has ended</h1>
        <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-[#5f6f68]">
          There are no sessions left to book on it. Your check-ins and notes are still on your dashboard, and you can
          choose a new plan any time.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/dashboard" className="inline-flex rounded-full bg-[#24382e] px-6 py-3.5 text-sm font-semibold text-white">
            Go to dashboard
          </Link>
          <Link href="/#pricing" className="text-sm font-semibold text-[#24382e] underline">
            See plans
          </Link>
        </div>
      </Card>
    );
  } else if (isPending) {
    const mandate = isAdvanced || mandatePending;
    body = (
      <Card className="text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#fbf3df]">
          <Spinner className="h-7 w-7" />
        </div>
        <h1 className={`${display.className} text-[1.7rem] leading-tight text-[#1f2d27]`}>
          {mandate ? "Waiting for your bank to approve" : "Confirming your payment…"}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-[#5f6f68]">
          {mandate
            ? "Monthly plans need a one-time approval (an autopay mandate) from your bank or UPI app. If your app is asking you to approve, do that now. This page checks again by itself."
            : "This usually takes a few seconds. UPI and bank approvals can take a minute. Keep this page open."}
        </p>
        {gaveUp ? (
          <p className="mx-auto mt-5 max-w-md rounded-2xl bg-[#f2f5f1] px-4 py-3 text-[13.5px] leading-snug text-[#3d4f4c]">
            It&apos;s taking longer than usual. You can close this page: we&apos;ll email you as soon as it&apos;s
            approved, and you can pick your time from your dashboard.
          </p>
        ) : (
          mandate && (
            <p className="mt-5 text-[12.5px] text-[#5f6f68]">
              You can close this page too. We&apos;ll email you once it&apos;s approved.
            </p>
          )
        )}
        {gaveUp && (
          <div className="mt-5 flex justify-center">
            <DashboardButton email={booking.email} />
          </div>
        )}
      </Card>
    );
  } else {
    body = (
      <>
        <Card>
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e7efe0] px-3 py-1 text-[12px] font-semibold text-[#24382e]">
              <Check className="h-3 w-3" />{" "}
              {fromDashboard
                ? `${booking.planName} · active`
                : booking.awaitingFirstCharge
                  ? "Plan active"
                  : "Payment received"}
            </span>
            <h1 className={`${display.className} mt-3 text-[2rem] leading-[1.1] text-[#1f2d27] sm:text-[2.4rem]`}>
              {sessionBooked
                ? "Your session is booked"
                : fromDashboard && canPick
                  ? booking.sessionsUsed > 0
                    ? "Pick your next session"
                    : "Pick your session time"
                  : "You’re all set"}{" "}
              <span aria-hidden>🌿</span>
            </h1>
            <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-[#5f6f68]">
              {sessionBooked
                ? `${therapistFirst} will see you on Google Meet.`
                : canPick
                  ? `One last step: pick a time with ${therapistFirst} that works for you.`
                  : isAdvanced && booking.awaitingFirstCharge
                    ? "You've booked your first session. Your other 2 unlock once your first monthly payment goes through."
                    : isAdvanced
                    ? "You've booked all your sessions for this month. New ones unlock when your plan renews."
                    : "Your session is already booked. Check your email for the invite."}
            </p>
          </div>

          {scheduleIssue && (
            <p className="mx-auto mt-4 max-w-md rounded-2xl border border-amber-200/70 bg-amber-50 px-4 py-3 text-center text-[13.5px] leading-relaxed text-amber-950/90" role="alert">
              {scheduleIssue === "conflict"
                ? "This booking had no paid sessions left, so that time isn't covered. Please cancel it from the Calendly email (or choose a new plan), and write to support@reliefy.life if you think this is wrong."
                : "We couldn't save your session time on our side. It's still booked with your therapist; please email support@reliefy.life with the time you picked so we can update your plan."}
            </p>
          )}

          <div className="mt-7">
            <Tracker at={trackerAt} />
          </div>

          {/* Receipt */}
          <div className="mt-7 flex flex-col gap-4 rounded-[22px] bg-[#f6f4ee] p-4 sm:flex-row sm:items-center">
            {therapist && (
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {therapist.photo ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={therapist.photo} alt="" className="h-12 w-12 shrink-0 rounded-2xl object-cover" />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#24382e] text-lg font-semibold text-white">
                    {(therapist.firstName || "T").charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1f2d27]">{fullName}</p>
                  <p className="text-[12.5px] text-[#5f6f68]">Your therapist</p>
                </div>
              </div>
            )}
            <dl className="grid grid-cols-3 gap-3 text-[12.5px] sm:flex sm:gap-6">
              <div>
                <dt className="text-[#5f6f68]">Plan</dt>
                <dd className="font-semibold text-[#1f2d27]">{booking.planName}</dd>
              </div>
              <div>
                {/* Advanced Care only authorises the mandate until the first monthly charge. */}
                <dt className="text-[#5f6f68]">{booking.awaitingFirstCharge ? "Price" : "Paid"}</dt>
                <dd className="font-semibold text-[#1f2d27]">
                  {formatPlanPrice(booking.amount, booking.currency || "INR")}
                  {isAdvanced && <span className="font-normal text-[#5f6f68]">/mo</span>}
                </dd>
              </div>
              <div>
                <dt className="text-[#5f6f68]">Sessions</dt>
                <dd className="font-semibold text-[#1f2d27]">
                  {isAdvanced ? "3 a month" : booking.sessionsTotal}
                </dd>
              </div>
            </dl>
          </div>
          {booking.email && (
            <p className="mt-3 text-center text-[12.5px] text-[#5f6f68]">
              Receipt sent to <span className="font-medium text-[#1f2d27]">{maskEmail(booking.email)}</span>
            </p>
          )}
        </Card>

        {/* Pick a time */}
        {showCalendly && (
          <Card className="mt-4 !p-0 overflow-hidden" delay={0.15}>
            <div className="border-b border-[#24382e]/[0.06] px-6 py-5 sm:px-8">
              <h2 className={`${display.className} text-xl text-[#1f2d27]`}>
                {booking.sessionsUsed > 0 ? "Pick a time for your next session" : isAdvanced ? "Pick a time for your first session" : "Pick your session time"}
              </h2>
              <p className="mt-1 text-[13px] text-[#5f6f68]">
                These are {therapistFirst}&apos;s open slots. Choose one and confirm; it takes a minute.
              </p>
            </div>
            <div ref={setCalendlyEl} className="calendly-inline-widget" data-url={calendlyUrl} style={{ minWidth: 320, height: 700 }} />
          </Card>
        )}

        {canPick && !therapist?.calendly && (
          <Card className="mt-4 text-center" delay={0.15}>
            <p className="text-[14px] leading-relaxed text-[#3d4f4c]">
              {therapist
                ? `${therapistFirst} hasn't opened online booking yet. We'll email you within 24 hours to set a time.`
                : "Your therapist is no longer taking sessions on Reliefy. We'll email you within 24 hours to arrange another therapist or a refund for your unused session."}{" "}
              Questions?{" "}
              <a href={`mailto:${config.resend.supportEmail}`} className="font-medium text-[#24382e] underline underline-offset-2">
                {config.resend.supportEmail}
              </a>
            </p>
          </Card>
        )}

        {/* What happens next */}
        {(sessionBooked || (isPaid && sessionsLeft === 0)) && (
          <Card className="mt-4" delay={0.1}>
            <h2 className={`${display.className} text-xl text-[#1f2d27]`}>What happens next</h2>
            <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-[#3d4f4c]">
              {[
                ["Check your email", "You'll get a calendar invite with the Google Meet link. Add it to your calendar so you get a reminder."],
                ["On the day", "Join from a quiet, private spot a couple of minutes early. Headphones help. Camera on or off is up to you."],
                ["In your first session", `${therapistFirst} will ask what brought you here and what you'd like to change. There are no wrong answers.`],
                ["Need to change the time?", "Use the reschedule link in your calendar invite."],
              ].map(([title, text]) => (
                <li key={title} className="flex gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e7efe0] text-[#24382e]">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>
                    <span className="font-semibold text-[#1f2d27]">{/[?.!]$/.test(title) ? title : `${title}.`}</span> {text}
                  </span>
                </li>
              ))}
            </ul>
            {isAdvanced && booking.awaitingFirstCharge && (
              <p className="mt-4 rounded-2xl bg-[#f2f5f1] px-4 py-3 text-[13px] text-[#3d4f4c]">
                Your other 2 sessions this month unlock once your first monthly payment of{" "}
                {formatPlanPrice(booking.amount, booking.currency || "INR")} goes through, usually within 2 days.
              </p>
            )}
            {isAdvanced && sessionBooked && sessionsLeft - 1 > 0 && (
              <p className="mt-4 rounded-2xl bg-[#f2f5f1] px-4 py-3 text-[13px] text-[#3d4f4c]">
                You have {sessionsLeft - 1} more session{sessionsLeft - 1 === 1 ? "" : "s"} this month. Book them any time
                from your dashboard.
              </p>
            )}
          </Card>
        )}

        <div className="mt-5 flex flex-col items-center gap-3">
          <DashboardButton email={booking.email} primary={sessionBooked || sessionsLeft === 0} />
          {!sessionBooked && canPick && (
            <p className="text-center text-[12.5px] text-[#5f6f68]">
              Not ready to pick a time? You can do it later from your dashboard.
            </p>
          )}
        </div>
      </>
    );
  }

  return (
    <main className="min-h-[100dvh] bg-[#e9eee6]">
      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" onLoad={() => setCalendlyLoaded(true)} onReady={() => setCalendlyLoaded(true)} />

      <div className="mx-auto w-full max-w-2xl px-3 pb-12 pt-3 sm:px-4">
        <header className="flex items-center justify-between px-3 py-4">
          <Link href="/" className="flex items-center gap-2" title={`${config.appName} home`}>
            <Image src="/logo.svg" alt="" width={28} height={28} className="h-7 w-7" />
            <span className={`${display.className} text-xl text-[#1f2d27]`}>{config.appName}</span>
          </Link>
        </header>

        <AnimatePresence mode="wait">
          <motion.div key={loading ? "loading" : isPaid ? "paid" : isPending ? "pending" : "other"}>{body}</motion.div>
        </AnimatePresence>

        <div className="mt-8 space-y-2 px-3 text-center text-[12px] leading-relaxed text-[#5f6f68]">
          <p>
            Questions?{" "}
            <a href={`mailto:${config.resend.supportEmail}`} className="font-medium text-[#24382e] underline underline-offset-2">
              {config.resend.supportEmail}
            </a>
          </p>
          <p>
            Reliefy isn&apos;t a crisis service. If you&apos;re in danger or thinking of harming yourself, call your local
            emergency number. In India, call {CRISIS_LINE.name}{" "}
            <a href={`tel:${CRISIS_LINE.number}`} className="font-semibold text-[#24382e] underline">
              {CRISIS_LINE.number}
            </a>{" "}
            (free, 24×7) or{" "}
            <a href="tel:112" className="font-semibold text-[#24382e] underline">
              112
            </a>
            ; elsewhere, find a free helpline at{" "}
            <a href={HELPLINE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#24382e] underline">
              findahelpline.com
            </a>
            .
          </p>
        </div>
      </div>
    </main>
  );
}

export default function BookingSuccess() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#e9eee6]">
          <Spinner />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
