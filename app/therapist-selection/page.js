"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Fraunces } from "next/font/google";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import config from "@/config";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

const ALL_SPECIALTIES = [
  "Anxiety",
  "Depression",
  "Relationship Issues",
  "Trauma",
  "LGBTQ+",
  "Substance Abuse",
  "Eating Disorders",
];

function scoreTherapist(therapist, prefs) {
  let score = 0;
  if (prefs.language && therapist.language?.toLowerCase() === prefs.language.toLowerCase()) score += 3;
  if (prefs.specialties?.length) {
    const overlap = therapist.specialties?.filter((s) =>
      prefs.specialties.some((p) => p.toLowerCase() === s.toLowerCase())
    );
    score += (overlap?.length || 0) * 2;
  }
  if (prefs.clientFocus && therapist.clientFocus?.some((c) => c.toLowerCase() === prefs.clientFocus.toLowerCase())) score += 2;
  if (prefs.gender) {
    const name = `${therapist.firstName} ${therapist.lastName}`.toLowerCase();
    if (prefs.gender === "no_preference") score += 1;
    else if (prefs.gender === "female" && name) score += 0;
  }
  if (therapist.availability?.length) score += 1;
  if (therapist.photo) score += 1;
  if (therapist.bio) score += 1;
  return score;
}

function TherapistCard({ therapist, recommended, planName, onSelect, onViewProfile }) {
  const initial = (therapist.firstName?.charAt(0) || "T").toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-emerald-900/[0.06] bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-emerald-200/60"
    >
      {recommended && (
        <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-emerald-600/25">
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
          Recommended
        </div>
      )}

      <div className="relative flex items-center gap-4 px-6 pt-6 pb-4">
        {therapist.photo ? (
          <img
            src={therapist.photo}
            alt={`${therapist.firstName} ${therapist.lastName}`}
            className="h-16 w-16 shrink-0 rounded-2xl object-cover shadow-md ring-2 ring-emerald-100/50"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 text-xl font-bold text-emerald-700 shadow-md ring-2 ring-emerald-100/50">
            {initial}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-[#1e2d2a] truncate">
            {therapist.firstName} {therapist.lastName}
          </h3>
          {therapist.licenseVerified && (
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 align-middle text-[11px] font-medium text-emerald-700" title="Reliefy checked this therapist's licence">
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden><polyline points="20 6 9 17 4 12" /></svg>
              Licence verified
            </span>
          )}
          {therapist.yearsOfExperience != null && (
            <p className="text-xs text-[#5c6e6a]/70">{therapist.yearsOfExperience} years experience</p>
          )}
          {therapist.language && (
            <p className="text-xs text-[#5c6e6a]/60 mt-0.5">{therapist.language}</p>
          )}
        </div>
      </div>

      {therapist.specialties?.length > 0 && (
        <div className="px-6 pb-3">
          <div className="flex flex-wrap gap-1.5">
            {therapist.specialties.slice(0, 4).map((s) => (
              <span key={s} className="rounded-full bg-emerald-50 border border-emerald-200/40 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                {s}
              </span>
            ))}
            {therapist.specialties.length > 4 && (
              <span className="rounded-full bg-gray-50 border border-gray-200/40 px-2.5 py-0.5 text-[10px] font-medium text-[#5c6e6a]/60">
                +{therapist.specialties.length - 4}
              </span>
            )}
          </div>
        </div>
      )}

      {therapist.bio && (
        <p className="px-6 pb-4 text-[13px] leading-relaxed text-[#5c6e6a]/75 line-clamp-2">
          {therapist.bio}
        </p>
      )}

      <div className="mt-auto border-t border-emerald-900/[0.04] px-6 py-4">
        <div className="flex items-center gap-3">
          {therapist.availability?.length > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-[#5c6e6a]/60">
              <svg className="h-3.5 w-3.5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
              {therapist.availability.length} days
            </div>
          )}
          <div className="ml-auto flex gap-2">
            <button
              onClick={() => onViewProfile(therapist)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-[#1e2d2a] ring-1 ring-emerald-900/[0.08] transition-all hover:bg-emerald-50 hover:ring-emerald-400/30"
            >
              View Profile
            </button>
            <button
              onClick={() => onSelect(therapist)}
              className="rounded-xl bg-gradient-to-b from-[#243834] to-[#1a2b28] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-900/15 transition-all hover:from-[#2d4540] hover:to-[#1f3330] hover:shadow-md"
            >
              Book Session
            </button>
          </div>
        </div>
      </div>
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

  useEffect(() => {
    const priceId = sessionStorage.getItem("selectedPriceId");
    const plan = config.stripe.plans.find((p) => p.priceId === priceId);
    setPlanName(plan?.name || "Starter Care");
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/therapists");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setTherapists(data);
      } catch {
        setError("Unable to load therapists. Please try again.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const prefs = useMemo(() => {
    try {
      const raw = sessionStorage.getItem("questionnaireAnswers");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, []);

  const scored = useMemo(() => {
    return therapists
      .map((t) => ({ ...t, _score: scoreTherapist(t, prefs) }))
      .sort((a, b) => b._score - a._score);
  }, [therapists, prefs]);

  const filtered = useMemo(() => {
    if (activeFilter === "all") return scored;
    return scored.filter((t) => t.specialties?.includes(activeFilter));
  }, [scored, activeFilter]);

  const topScore = scored[0]?._score || 0;

  const handleSelect = (therapist) => {
    const id = therapist._id || therapist.id;
    sessionStorage.setItem("selectedTherapistId", id);
    router.push("/confirm-booking");
  };

  const handleViewProfile = (therapist) => {
    const id = therapist._id || therapist.id;
    sessionStorage.setItem("selectedTherapistId", id);
    router.push(`/therapist-profile/${id}`);
  };

  const plan = config.stripe.plans.find((p) => p.name === planName);

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f6f9f7]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-emerald-200/30 via-teal-100/20 to-transparent blur-3xl" />
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-gradient-to-br from-sky-100/25 via-blue-50/15 to-transparent blur-3xl" />
      </div>

      <Header />

      <div className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className={`${display.className} text-3xl font-semibold tracking-tight text-[#1e2d2a] sm:text-4xl`}>
            Choose your therapist
          </h1>
          <p className="mt-3 text-sm text-[#5c6e6a]/80 max-w-md mx-auto leading-relaxed">
            Browse our vetted professionals and find the right match for your needs.
            {plan && (
              <span className="mt-1 block text-emerald-700 font-medium">{plan.name}</span>
            )}
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => setActiveFilter("all")}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                activeFilter === "all"
                  ? "bg-[#1a2b28] text-white shadow-sm"
                  : "bg-white text-[#5c6e6a] ring-1 ring-emerald-900/[0.06] hover:bg-emerald-50"
              }`}
            >
              All therapists
            </button>
            {ALL_SPECIALTIES.map((s) => (
              <button
                key={s}
                onClick={() => setActiveFilter(s)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                  activeFilter === s
                    ? "bg-[#1a2b28] text-white shadow-sm"
                    : "bg-white text-[#5c6e6a] ring-1 ring-emerald-900/[0.06] hover:bg-emerald-50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </motion.div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
            <p className="mt-3 text-sm text-[#5c6e6a]/60">Finding therapists for you...</p>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-24">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-[#1a2b28] px-5 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-400">
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            </div>
            <p className="text-sm font-medium text-[#1e2d2a]">No therapists found</p>
            <p className="mt-1 text-xs text-[#5c6e6a]/60">Try adjusting your filters</p>
            {activeFilter !== "all" && (
              <button
                onClick={() => setActiveFilter("all")}
                className="mt-4 rounded-xl px-4 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50"
              >
                Show all
              </button>
            )}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <AnimatePresence mode="popLayout">
            <motion.div
              layout
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map((t) => (
                <TherapistCard
                  key={t._id || t.id}
                  therapist={t}
                  recommended={t._score >= topScore && topScore > 2}
                  planName={planName}
                  onSelect={handleSelect}
                  onViewProfile={handleViewProfile}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      <Footer />
    </main>
  );
}
