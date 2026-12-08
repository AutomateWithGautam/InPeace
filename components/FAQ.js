"use client";

import { useRef, useState } from "react";
import { PRICING_ANSWER } from "@/components/StructuredData";

const faqList = [
  {
    question: "What is Reliefy?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Reliefy makes mental health support affordable and easy to reach, 100% online. You can talk one-to-one with a
        verified therapist and use daily tools on your dashboard (mood check-ins, guided habits and an AI wellness
        companion) between sessions.
      </div>
    ),
  },
  {
    question: "How do therapy sessions work?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>Sessions are private, 40-minute video calls on Google Meet. Here&apos;s how it goes:</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Choose a plan and answer a short questionnaire.</li>
          <li>Pick a therapist whose profile fits you.</li>
          <li>Pay securely, then choose a time on your therapist&apos;s calendar.</li>
          <li>You get a private Google Meet link for your session.</li>
        </ol>
        <p>After each session your therapist shares a short summary and next steps on your dashboard.</p>
      </div>
    ),
  },
  {
    question: "How much does Reliefy cost?",
    answer: <div className="space-y-2 leading-relaxed">{PRICING_ANSWER}</div>,
  },
  {
    question: "Who are the therapists?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Every therapist applies to join and we check their qualifications and licence before their profile goes live.
        You can read each therapist&apos;s profile (specialties, languages, experience and who they work with) and
        choose the one who feels right for you.
      </div>
    ),
  },
  {
    question: "Can I switch therapist?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Yes, and it&apos;s free. On your dashboard, choose <strong>Switch therapist</strong> and pick someone new. Sessions
        you&apos;ve paid for but haven&apos;t used move to them, and on Advanced Care every month after that is with them
        too. Your notes from your previous therapist stay on your dashboard, and your new therapist doesn&apos;t see them.
        If you already have a session booked, cancel it first using the link in your confirmation email.
      </div>
    ),
  },
  {
    question: "Is my information private?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Yes. Your sessions are private between you and your therapist, and we never sell your data. Your therapist only
        sees your daily check-ins if you choose to share them, and you can switch that off at any time. Read our{" "}
        <a href="/privacy-policy" className="font-medium text-emerald-800 underline">Privacy Policy</a> for details.
      </div>
    ),
  },
  {
    question: "Can I cancel my subscription?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Yes, anytime from your dashboard. Your plan stays active until the end of the period you&apos;ve paid for, and
        you won&apos;t be charged again.
      </div>
    ),
  },
  {
    question: "Can I get a refund?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        For therapy sessions, yes: if you cancel at least 24 hours before your session, if your therapist doesn&apos;t
        attend, or if a technical problem stops the session from happening. Completed or missed sessions aren&apos;t
        refundable. Email{" "}
        <a href="mailto:support@reliefy.life" className="font-medium text-emerald-800 underline">support@reliefy.life</a>{" "}
        with your order details. See the full{" "}
        <a href="/Refund-Policy" className="font-medium text-emerald-800 underline">Refund Policy</a>.
      </div>
    ),
  },
  {
    question: "What if I'm in crisis?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Reliefy isn&apos;t an emergency service. If you&apos;re in danger or thinking about suicide, please call your
        local emergency number right away. In India, call Tele-MANAS on{" "}
        <a href="tel:14416" className="font-semibold text-emerald-800 underline">14416</a> (free, 24×7) or{" "}
        <a href="tel:112" className="font-semibold text-emerald-800 underline">112</a>. Elsewhere, you can find a free
        helpline in your country at{" "}
        <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-800 underline">findahelpline.com</a>.
      </div>
    ),
  },
];

const Item = ({ item }) => {
  const accordion = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li className="rounded-2xl border border-emerald-900/8 bg-white/70 shadow-sm transition hover:border-emerald-700/15">
      <button
        type="button"
        className="flex w-full items-start gap-3 rounded-2xl px-5 py-5 text-left md:px-6"
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(!isOpen);
        }}
        aria-expanded={isOpen}
      >
        <span
          className={`flex-1 text-base font-medium leading-snug md:text-lg ${
            isOpen ? "text-emerald-800" : "text-[#1e2d2a]"
          }`}
        >
          {item?.question}
        </span>
        <span
          className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-900/10 bg-emerald-50/80 text-emerald-800 transition ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      <div
        ref={accordion}
        className="overflow-hidden transition-all duration-300 ease-out"
        style={
          isOpen
            ? { maxHeight: accordion?.current?.scrollHeight ?? 2000, opacity: 1 }
            : { maxHeight: 0, opacity: 0 }
        }
      >
        <div className="border-t border-emerald-900/6 px-5 pb-5 pt-0 leading-relaxed text-[#3d4f4c]/90 md:px-6">
          {item?.answer}
        </div>
      </div>
    </li>
  );
};

const FAQ = () => {
  return (
    <section className="relative scroll-mt-20 overflow-hidden" id="faq">
      <div
        className="absolute inset-0 bg-[linear-gradient(180deg,#f4f7fb_0%,#f7faf8_100%)]"
        aria-hidden
      />
      <div className="relative z-10 mx-auto max-w-6xl px-6 py-24 sm:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-14">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-900/50">
            FAQ
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[#1e2d2a] sm:text-4xl">
            Frequently Asked Questions
          </h2>
        </div>

        <ul className="mx-auto flex max-w-3xl flex-col gap-3">
          {faqList.map((item, i) => (
            <Item key={i} item={item} />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default FAQ;
