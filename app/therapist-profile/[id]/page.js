"use client";

import { licenceType } from "@/lib/licenceTypes";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Fraunces } from "next/font/google";
import { motion } from "framer-motion";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import config from "@/config";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

function TagList({ items, accent = false }) {
  if (!items?.length) return <span className="text-[#5c6e6a]/40 italic text-xs">Not specified</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <span
          key={t}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            accent
              ? "bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/50 text-emerald-700"
              : "bg-gray-50 border border-gray-200/50 text-[#5c6e6a]"
          }`}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function InfoSection({ icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50/80 text-emerald-600">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/50 mb-1">{label}</span>
        <div className="text-sm text-[#1e2d2a]">{children}</div>
      </div>
    </div>
  );
}

export default function TherapistProfile() {
  const router = useRouter();
  const params = useParams();
  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/therapists/${params.id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setTherapist(data);
      } catch {
        setError("Therapist not found.");
      } finally {
        setLoading(false);
      }
    })();
  }, [params.id]);

  const handleBook = () => {
    const id = therapist._id || therapist.id;
    sessionStorage.setItem("selectedTherapistId", id);
    router.push("/confirm-booking");
  };

  const initial = (therapist?.firstName?.charAt(0) || "T").toUpperCase();
  const fullName = therapist ? `${therapist.firstName} ${therapist.lastName}` : "";

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f6f9f7]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-emerald-200/30 via-teal-100/20 to-transparent blur-3xl" />
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-gradient-to-br from-sky-100/25 via-blue-50/15 to-transparent blur-3xl" />
      </div>

      <Header />

      <div className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Link
            href="/therapist-selection"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5c6e6a] transition-colors hover:text-[#1e2d2a]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
            Back to therapists
          </Link>
        </motion.div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
            <p className="mt-3 text-sm text-[#5c6e6a]/60">Loading profile...</p>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-24">
            <p className="text-sm text-red-600">{error}</p>
            <Link href="/therapist-selection" className="mt-4 rounded-xl bg-[#1a2b28] px-5 py-2 text-sm font-semibold text-white">
              Browse therapists
            </Link>
          </div>
        )}

        {therapist && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/80 shadow-xl backdrop-blur-sm">
              {/* Header */}
              <div className="relative bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 px-8 py-10 sm:px-10 sm:py-12">
                <div className="pointer-events-none absolute inset-0" aria-hidden>
                  <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/5" />
                  <div className="absolute -bottom-8 -left-8 h-36 w-36 rounded-full bg-white/5" />
                </div>
                <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                  {therapist.photo ? (
                    <img
                      src={therapist.photo}
                      alt={fullName}
                      className="h-24 w-24 shrink-0 rounded-2xl border-[3px] border-white/20 object-cover shadow-xl sm:h-28 sm:w-28"
                    />
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-[3px] border-white/20 bg-white/10 text-3xl font-bold text-white shadow-xl backdrop-blur-sm sm:h-28 sm:w-28">
                      {initial}
                    </div>
                  )}
                  <div className="text-center sm:text-left">
                    <h1 className={`${display.className} text-2xl font-semibold text-white sm:text-3xl`}>
                      {fullName}
                    </h1>
                    {therapist.licenseVerified && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white" title="Reliefy checked this therapist's licence against the official register or certificate">
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden><polyline points="20 6 9 17 4 12" /></svg>
                        Licence verified
                      </span>
                    )}
                    {therapist.yearsOfExperience != null && (
                      <p className="mt-1 text-sm text-emerald-200/70">{therapist.yearsOfExperience} years of experience</p>
                    )}
                    {therapist.language && (
                      <p className="mt-0.5 text-sm text-emerald-200/60">Speaks {therapist.language}</p>
                    )}
                    <button
                      onClick={handleBook}
                      className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/25 hover:shadow-lg"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                      Book with {therapist.firstName}
                    </button>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="px-8 py-8 sm:px-10">
                {therapist.bio && (
                  <div className="mb-8">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/50 mb-3">About</h2>
                    <p className="text-sm leading-relaxed text-[#1e2d2a]/80">{therapist.bio}</p>
                  </div>
                )}

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-1">
                    <InfoSection
                      label="Therapy types"
                      icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>}
                    >
                      <TagList items={therapist.therapyTypes} accent />
                    </InfoSection>

                    <InfoSection
                      label="Specialties"
                      icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" /></svg>}
                    >
                      <TagList items={therapist.specialties} accent />
                    </InfoSection>

                    <InfoSection
                      label="Client focus"
                      icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>}
                    >
                      <TagList items={therapist.clientFocus} />
                    </InfoSection>
                  </div>

                  <div className="space-y-1">
                    <InfoSection
                      label="License"
                      icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>}
                    >
                      {therapist.license ? (
                        <>
                          {licenceType(therapist.licenseType)?.label && (
                            <span className="block text-xs text-[#5c6e6a]/70">{licenceType(therapist.licenseType).label}</span>
                          )}
                          {therapist.license}
                          {therapist.licenseIssuer ? ` · ${therapist.licenseIssuer}` : ""}
                        </>
                      ) : (
                        <span className="text-[#5c6e6a]/40 italic">Not provided</span>
                      )}
                    </InfoSection>

                    <InfoSection
                      label="Country"
                      icon={<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>}
                    >
                      {therapist.country || <span className="text-[#5c6e6a]/40 italic">Not specified</span>}
                    </InfoSection>
                  </div>
                </div>

                {/* Availability */}
                {therapist.availability?.length > 0 && (
                  <div className="mt-8">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5c6e6a]/50 mb-3">Availability</h2>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {therapist.availability.map((slot) => (
                        <div
                          key={slot.day}
                          className="flex items-center gap-3 rounded-xl bg-emerald-50/50 border border-emerald-100/60 px-4 py-3"
                        >
                          <div className="h-2 w-2 rounded-full bg-emerald-500" />
                          <span className="text-sm font-medium text-[#1e2d2a]">{slot.day}</span>
                          <span className="ml-auto text-xs text-[#5c6e6a]/60">
                            {slot.startTime} – {slot.endTime}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Book CTA */}
                <div className="mt-10 border-t border-emerald-900/[0.05] pt-8">
                  <motion.button
                    onClick={handleBook}
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    className="w-full rounded-xl bg-gradient-to-b from-[#243834] to-[#1a2b28] py-4 text-[14px] font-bold tracking-[0.03em] text-white shadow-[0_4px_14px_-2px_rgba(26,43,40,0.45)] ring-1 ring-white/15 transition-all hover:from-[#2d4540] hover:to-[#1f3330] hover:shadow-[0_8px_28px_-4px_rgba(26,43,40,0.45)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      Book a session with {therapist.firstName}
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                    </span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </main>
  );
}
