"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { display } from "@/components/dashboard/ui";
import config from "@/config";
import { useMyPlans } from "@/lib/useMyPlans";

// Questionnaire answers use everyday words; therapists list clinical specialties.
// Each concern maps to words we look for in a therapist's specialties.
const CONCERN_WORDS = {
  "stress / burnout": ["stress", "burnout"],
  stress: ["stress", "burnout"],
  anxiety: ["anxiety", "panic"],
  "low mood": ["depression", "mood"],
  depression: ["depression", "mood"],
  relationships: ["relationship", "couple"],
  "relationship issues": ["relationship", "couple"],
  "career issues": ["career", "work", "stress"],
  "self-esteem": ["self-esteem", "confidence"],
  "family conflict": ["family"],
  grief: ["grief", "loss", "bereavement"],
};

const DAY_SHORT = { monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun" };

const lower = (s) => String(s || "").toLowerCase();

function readPrefs() {
  try {
    const raw = sessionStorage.getItem("questionnaireAnswers");
    const a = raw ? JSON.parse(raw) : {};
    const concerns = [a.primaryConcern, a.therapyNeeds].flat().filter((c) => c && lower(c) !== "other");
    return { language: a.language || "", concerns };
  } catch {
    return { language: "", concerns: [] };
  }
}

/** Which of the member's answers this therapist covers, in plain words. */
function matchReasons(t, prefs) {
  const reasons = [];
  const specs = (t.specialties || []).map(lower);
  for (const c of prefs.concerns) {
    const words = CONCERN_WORDS[lower(c)] || [lower(c)];
    if (specs.some((s) => words.some((w) => s.includes(w)))) reasons.push(c);
  }
  const langs = [t.language, t.languageOther].map(lower).join(" ");
  if (prefs.language && langs.includes(lower(prefs.language))) reasons.push(`Speaks ${prefs.language}`);
  return reasons;
}

function score(t, reasons) {
  return reasons.length * 3 + (t.licenseVerified ? 1 : 0) + (t.photo ? 1 : 0) + (t.bio ? 1 : 0) + (t.availability?.length ? 1 : 0);
}

const daysLabel = (availability = []) => {
  const days = [...new Set(availability.map((a) => DAY_SHORT[lower(a.day)] || a.day))];
  return days.length ? days.join(" · ") : "";
};

const Check = ({ className = "h-3 w-3" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

function Avatar({ t, size = "h-[72px] w-[72px]" }) {
  if (t.photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={t.photo} alt="" className={`${size} shrink-0 rounded-[22px] object-cover`} />;
  }
  return (
    <div className={`${size} flex shrink-0 items-center justify-center rounded-[22px] bg-[#e7efe0] text-2xl font-semibold text-[#24382e] ${display.className}`}>
      {(t.firstName?.charAt(0) || "T").toUpperCase()}
    </div>
  );
}

function TherapistCard({ t, reasons, recommended, onSelect, onViewProfile, index }) {
  const languages = [t.language, t.languageOther].filter(Boolean).join(", ");
  const days = daysLabel(t.availability);
  const specialties = t.specialties || [];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col rounded-[28px] bg-white p-6 shadow-[0_1px_2px_rgba(31,45,39,0.04),0_8px_24px_-12px_rgba(31,45,39,0.08)] transition-shadow duration-300 hover:shadow-[0_2px_4px_rgba(31,45,39,0.05),0_24px_48px_-20px_rgba(31,45,39,0.22)] ${
        recommended ? "ring-2 ring-[#9cb88a]" : "ring-1 ring-black/[0.03]"
      }`}
    >
      {recommended && (
        <span className="absolute -top-3 left-6 inline-flex items-center gap-1.5 rounded-full bg-[#24382e] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
          <span aria-hidden>🌿</span> Best match for you
        </span>
      )}

      <div className="flex items-start gap-4">
        <Avatar t={t} />
        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className={`${display.className} truncate text-[1.35rem] leading-tight text-[#1f2d27]`}>
            {t.firstName} {t.lastName}
          </h3>
          <p className="mt-1 text-[13px] text-[#5f6f68]">
            {[t.yearsOfExperience != null ? `${t.yearsOfExperience} yrs experience` : null, languages].filter(Boolean).join(" · ")}
          </p>
          {t.licenseVerified && (
            <span
              className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#e7efe0] px-2.5 py-0.5 text-[11px] font-medium text-[#24382e]"
              title="Reliefy checked this therapist's licence"
            >
              <Check /> Licence verified
            </span>
          )}
        </div>
      </div>

      {reasons.length > 0 && (
        <div className="mt-5 rounded-2xl bg-[#f3f7f0] px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5f7a52]">Matches what you told us</p>
          <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
            {reasons.map((r) => (
              <li key={r} className="inline-flex items-center gap-1 text-[13px] text-[#24382e]">
                <Check className="h-3 w-3 text-[#6e8f5e]" /> {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {t.bio && <p className="mt-4 line-clamp-3 text-[14px] leading-relaxed text-[#4c5c55]">{t.bio}</p>}

      {specialties.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {specialties.slice(0, 4).map((s) => (
            <span key={s} className="rounded-full bg-[#f6f4ee] px-3 py-1 text-[12px] font-medium text-[#3d4f47]">
              {s}
            </span>
          ))}
          {specialties.length > 4 && (
            <span className="rounded-full px-2 py-1 text-[12px] text-[#5f6f68]">+{specialties.length - 4} more</span>
          )}
        </div>
      )}

      <div className="mt-auto pt-6">
        {days && (
          <p className="mb-4 flex items-center gap-2 text-[12.5px] text-[#5f6f68]">
            <svg className="h-4 w-4 text-[#6e8f5e]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="4" width="18" height="18" rx="3" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            Usually available {days}
          </p>
        )}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => onViewProfile(t)}
            className="flex-1 rounded-full px-4 py-3 text-sm font-semibold text-[#24382e] ring-1 ring-[#24382e]/15 transition hover:bg-[#f3f7f0]"
          >
            View profile
          </button>
          <button
            type="button"
            onClick={() => onSelect(t)}
            className="flex-[1.3] rounded-full bg-[#24382e] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1a2a22]"
          >
            Choose {t.firstName}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-[28px] bg-white p-6 shadow-[0_1px_2px_rgba(31,45,39,0.04)]">
      <div className="flex gap-4">
        <div className="h-[72px] w-[72px] animate-pulse rounded-[22px] bg-[#24382e]/[0.06]" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="h-5 w-2/3 animate-pulse rounded-full bg-[#24382e]/[0.07]" />
          <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-[#24382e]/[0.05]" />
        </div>
      </div>
      <div className="mt-6 space-y-2">
        <div className="h-3.5 animate-pulse rounded-full bg-[#24382e]/[0.05]" />
        <div className="h-3.5 w-5/6 animate-pulse rounded-full bg-[#24382e]/[0.05]" />
      </div>
      <div className="mt-8 h-11 animate-pulse rounded-full bg-[#24382e]/[0.06]" />
    </div>
  );
}

const STEPS = ["Your answers", "Choose a therapist", "Confirm & pay"];

// Plans that include sessions with a therapist (Community Care has none).
const THERAPY_PLANS = config.stripe.plans.filter((p) => p.name === "Starter Care" || p.name === "Advanced Care");

const priceLabel = (p) => `₹${p.price.toLocaleString("en-IN")}${p.isSubscription ? " / month" : " one-time"}`;

/** The current plan, with an in-place switch between the therapy plans (no new questionnaire). */
function PlanCard({ plan, onChange, me }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.08 }}
      className="self-start lg:w-[340px] lg:self-auto"
    >
      <div className="flex items-center gap-4 rounded-[24px] bg-[#24382e] py-4 pl-5 pr-4 text-white">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/60">Your plan</p>
          <p className={`${display.className} text-lg leading-tight`}>{plan.name}</p>
          <p className="text-[13px] text-white/75">{priceLabel(plan)}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="rounded-full bg-white/10 px-3.5 py-2 text-[12.5px] font-medium text-white transition hover:bg-white/20"
        >
          {open ? "Done" : "Change"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="mt-2 space-y-2 rounded-[24px] bg-white p-2 ring-1 ring-[#24382e]/10" role="radiogroup" aria-label="Choose a plan">
              {THERAPY_PLANS.map((p) => {
                const active = p.name === plan.name;
                const sessions = p.features?.[0]?.name;
                const isCurrent = me?.currentPlan === p.name;
                const blocked = Boolean(me?.blocked?.[p.name]);
                return (
                  <button
                    key={p.priceId}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={blocked}
                    onClick={() => {
                      onChange(p);
                      setOpen(false);
                    }}
                    className={`flex w-full items-start gap-3 rounded-[18px] px-4 py-3 text-left transition ${
                      blocked ? "cursor-not-allowed opacity-60" : active ? "bg-[#e7efe0]" : "hover:bg-[#f6f4ee]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        active ? "border-[#24382e] bg-[#24382e] text-white" : "border-[#24382e]/25"
                      }`}
                      aria-hidden
                    >
                      {active && <Check className="h-2.5 w-2.5" />}
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-sm font-semibold text-[#1f2d27]">{p.name}</span>
                        <span className="text-[13px] text-[#5f6f68]">{priceLabel(p)}</span>
                      </span>
                      {sessions && <span className="mt-0.5 block text-[12.5px] leading-snug text-[#5f6f68]">{sessions}</span>}
                      {isCurrent && (
                        <span className="mt-1 inline-block rounded-full bg-[#e7efe0] px-2 py-0.5 text-[11px] font-semibold text-[#24382e]">
                          Your current plan
                        </span>
                      )}
                      {me?.currentPlan === "Community Care" && p.name === "Advanced Care" && (
                        <span className="mt-1 block text-[12px] leading-snug text-[#5f6f68]">
                          Replaces your Community Care subscription, so you never pay for both.
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
              <p className="px-4 pb-2 pt-1 text-[12px] text-[#5f6f68]">
                {me?.currentPlan ? (
                  <>
                    Your plan and sessions are on{" "}
                    <Link href="/dashboard" className="font-semibold text-[#24382e] underline-offset-2 hover:underline">
                      your dashboard
                    </Link>
                  </>
                ) : (
                  <>
                    Just want the community?{" "}
                    <Link href="/#pricing" className="font-semibold text-[#24382e] underline-offset-2 hover:underline">
                      See Community Care
                    </Link>
                  </>
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function TherapistSelection() {
  const router = useRouter();
  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [planName, setPlanName] = useState("");
  const [prefs, setPrefs] = useState({ language: "", concerns: [] });
  const [leaving, setLeaving] = useState(null);
  const { me } = useMyPlans();

  // Read browser storage after mount so the server and first client render match.
  useEffect(() => {
    try {
      const priceId = sessionStorage.getItem("selectedPriceId");
      const p = THERAPY_PLANS.find((x) => x.priceId === priceId) || THERAPY_PLANS[0];
      sessionStorage.setItem("selectedPriceId", p.priceId);
      setPlanName(p.name);
    } catch {
      setPlanName(THERAPY_PLANS[0].name);
    }
    setPrefs(readPrefs());
  }, []);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/therapists");
      if (!res.ok) throw new Error();
      setTherapists(await res.json());
    } catch {
      setError("We couldn't load the therapists. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const ranked = useMemo(
    () =>
      therapists
        .map((t) => {
          const reasons = matchReasons(t, prefs);
          return { t, reasons, score: score(t, reasons) };
        })
        .sort((a, b) => b.score - a.score),
    [therapists, prefs]
  );

  // Only offer filters that at least one therapist covers.
  const filters = useMemo(() => {
    const counts = new Map();
    therapists.forEach((t) => (t.specialties || []).forEach((s) => counts.set(s, (counts.get(s) || 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s);
  }, [therapists]);

  const shown = activeFilter === "all" ? ranked : ranked.filter(({ t }) => t.specialties?.includes(activeFilter));
  const bestId = ranked[0]?.reasons.length ? ranked[0].t._id || ranked[0].t.id : null;
  const plan = config.stripe.plans.find((p) => p.name === planName);
  const hasPrefs = prefs.concerns.length > 0 || prefs.language;

  const choosePlan = (p) => {
    try {
      sessionStorage.setItem("selectedPriceId", p.priceId);
    } catch {
      /* storage blocked: the choice still applies on this page */
    }
    setPlanName(p.name);
  };

  // Already on Advanced Care: a second Advanced plan isn't possible, so offer a single extra session.
  useEffect(() => {
    if (planName && me?.blocked?.[planName]) {
      const fallback = THERAPY_PLANS.find((p) => !me.blocked[p.name]);
      if (fallback) choosePlan(fallback);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me, planName]);

  const go = (t, path) => {
    const id = t._id || t.id;
    try {
      sessionStorage.setItem("selectedTherapistId", id);
    } catch {
      /* storage blocked: the next page will ask again */
    }
    setLeaving(id);
    router.push(path(id));
  };

  return (
    <main className="flex min-h-screen flex-col bg-[#e9eee6]">
      <Header />

      <div className="mx-auto w-full max-w-[1240px] flex-1 px-3 pb-10 pt-3 sm:px-4 lg:pt-4">
        <div className="rounded-[32px] bg-[#fbfaf7] px-5 pb-14 pt-8 sm:px-8 lg:px-12 lg:pt-12">
          {/* Steps */}
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px]" aria-label="Booking steps">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${
                    i < 1 ? "bg-[#9cb88a] text-white" : i === 1 ? "bg-[#24382e] text-white" : "bg-[#24382e]/[0.07] text-[#5f6f68]"
                  }`}
                >
                  {i < 1 ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <span className={i === 1 ? "font-semibold text-[#1f2d27]" : "text-[#5f6f68]"} aria-current={i === 1 ? "step" : undefined}>
                  {s}
                </span>
                {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-[#24382e]/15" aria-hidden />}
              </li>
            ))}
          </ol>

          {/* Heading + plan */}
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              <h1 className={`${display.className} text-[2.1rem] leading-[1.1] text-[#1f2d27] sm:text-[2.8rem]`}>
                Find someone who feels right <span aria-hidden>🌿</span>
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#5f6f68]">
                {hasPrefs
                  ? "We've put the therapists who match your answers first. Read a little about each one, then choose who you'd like to talk to."
                  : "Read a little about each therapist, then choose who you'd like to talk to. You can look at a full profile before deciding."}
              </p>
            </motion.div>

            {plan && (
              <div className="flex flex-col gap-2 lg:w-[340px]">
                <PlanCard plan={plan} onChange={choosePlan} me={me} />
                {me && (
                  <p className="truncate px-2 text-[12.5px] text-[#5f6f68]">
                    Booking as <span className="font-semibold text-[#1f2d27]">{me.email}</span>
                  </p>
                )}
                {me?.unscheduled && (
                  <p className="rounded-2xl bg-[#fbf3df] px-4 py-2.5 text-[12.5px] leading-snug text-[#6b5320]">
                    You still have {me.unscheduled.sessionsLeft === 1 ? "a session" : `${me.unscheduled.sessionsLeft} sessions`} to
                    book.{" "}
                    <Link href="/dashboard" className="font-semibold underline underline-offset-2">
                      Pick a time
                    </Link>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Filters */}
          {filters.length > 1 && (
            <div className="-mx-5 mt-9 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap" role="group" aria-label="Filter by specialty">
                {["all", ...filters].map((f) => {
                  const active = activeFilter === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setActiveFilter(f)}
                      aria-pressed={active}
                      className={`whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition ${
                        active ? "bg-[#24382e] text-white" : "bg-white text-[#3d4f47] ring-1 ring-[#24382e]/10 hover:bg-[#f3f7f0]"
                      }`}
                    >
                      {f === "all" ? "All therapists" : f}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!loading && !error && therapists.length > 0 && (
            <p className="mt-6 text-[13px] text-[#5f6f68]">
              {shown.length} {shown.length === 1 ? "therapist" : "therapists"}
              {activeFilter !== "all" && ` for ${activeFilter.toLowerCase()}`}
            </p>
          )}

          {/* List */}
          <div className="mt-5">
            {loading && (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading therapists">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            )}

            {error && (
              <div className="flex flex-col items-center rounded-[28px] bg-white px-6 py-14 text-center">
                <p className="text-[15px] text-[#1f2d27]">{error}</p>
                <button type="button" onClick={load} className="mt-5 rounded-full bg-[#24382e] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1a2a22]">
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && shown.length === 0 && (
              <div className="flex flex-col items-center rounded-[28px] bg-white px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e7efe0] text-2xl" aria-hidden>
                  🌱
                </span>
                <p className={`${display.className} mt-4 text-xl text-[#1f2d27]`}>
                  {therapists.length ? "No one for this filter yet" : "Our therapists are getting ready"}
                </p>
                <p className="mt-1.5 max-w-sm text-sm text-[#5f6f68]">
                  {therapists.length
                    ? "Try another specialty, or see everyone."
                    : "We're verifying our first therapists. Nothing has been charged. Join the community meanwhile, or ask us to tell you when booking opens."}
                </p>
                {!therapists.length && (
                  <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row">
                    <Link href="/#pricing" className="rounded-full bg-[#24382e] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1a2a22]">
                      See Community Care
                    </Link>
                    <Link href="/contact" className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#24382e] ring-1 ring-[#24382e]/15 hover:bg-[#f3f7f0]">
                      Ask to be notified
                    </Link>
                  </div>
                )}
                {activeFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setActiveFilter("all")}
                    className="mt-5 rounded-full px-5 py-2.5 text-sm font-semibold text-[#24382e] ring-1 ring-[#24382e]/15 hover:bg-[#f3f7f0]"
                  >
                    Show all therapists
                  </button>
                )}
              </div>
            )}

            {!loading && !error && shown.length > 0 && (
              <motion.div layout className="grid gap-6 pt-3 md:grid-cols-2 xl:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {shown.map(({ t, reasons }, i) => {
                    const id = t._id || t.id;
                    return (
                      <TherapistCard
                        key={id}
                        index={i}
                        t={t}
                        reasons={reasons}
                        recommended={id === bestId}
                        onSelect={(x) => go(x, () => "/confirm-booking")}
                        onViewProfile={(x) => go(x, (xid) => `/therapist-profile/${xid}`)}
                      />
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </div>

          {/* Reassurance */}
          <div className="mt-12 grid gap-3 sm:grid-cols-3">
            {[
              ["🛡️", "Checked before they join", "We verify each therapist's credentials before approving them."],
              ["💻", "40 minutes on Google Meet", "Private video sessions from wherever you feel comfortable."],
              ["🗓️", "You pick the time", "Book a slot on your therapist's calendar after you confirm."],
            ].map(([emoji, title, text]) => (
              <div key={title} className="flex gap-3 rounded-[22px] bg-[#f3f1ea] px-5 py-4">
                <span className="text-xl" aria-hidden>
                  {emoji}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#1f2d27]">{title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#5f6f68]">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {leaving && (
        <div className="fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-[#24382e]/10" role="progressbar" aria-label="Opening">
          <div className="h-full w-1/3 animate-[loadbar_1s_ease-in-out_infinite] bg-[#24382e]" />
        </div>
      )}
      <style jsx global>{`
        @keyframes loadbar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>

      <Footer />
    </main>
  );
}
