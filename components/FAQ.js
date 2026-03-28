"use client";

import { useRef, useState } from "react";

const faqList = [
  {
    question: "What is Reliefy?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Reliefy is dedicated to making mental health support accessible and affordable for everyone. Our 100% online platform connects individuals with professional therapists, ensuring help is always within reach. Whether you need guidance through life’s challenges or just someone to talk to, Reliefy bridges the gap between those seeking support and those ready to provide it.
      </div>
    ),
  },
  {
    question: "What does community chat support mean?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Community chat support gives you access to a safe, moderated space where you can talk openly about mental health with others who may be going through similar experiences. Conversations are peer-led, and coaches are present to guide discussions, share general advice, and ensure the space remains supportive and respectful.
        <br /><br />
        This chat is meant for support and connection. It is not a replacement for professional therapy or crisis care.
      </div>
    ),
  },
  {
    question: "Who will be helping me ?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        After you sign up, we will match you to an available therapist who fits your objectives, preferences, and the type of issues you are dealing with.
      </div>
    ),
  },
  {
    question: "Can I get a refund?",
    answer: <p>Yes! You can request a refund within 7 days of your purchase. Reach out by email.</p>,
  },
  {
    question: "I signed up. How long until I'm matched with a therapist?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        The matching process can take a few hours or a few days, depending on therapist availability.
      </div>
    ),
  },
  {
    question: "How will I communicate with my therapist?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>You can get therapy in four ways:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>
            <strong>Exchanging messages:</strong> Chat privately with your therapist through text.
          </li>
          <li>
            <strong>Chatting live:</strong> Have real-time conversations via chat.
          </li>
          <li>
            <strong>Speaking over the phone:</strong> Connect with your therapist through voice calls.
          </li>
          <li>
            <strong>Video conferencing:</strong> Have face-to-face therapy sessions over video.
          </li>
        </ul>
        <p>You can use different ways at different times as you wish, based on your needs, availability, and convenience.</p>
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
        <div className="mb-14 text-center md:mb-16 md:text-left">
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
