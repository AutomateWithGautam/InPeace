"use client";

import { motion } from "framer-motion";
import { Fraunces } from "next/font/google";
import Link from "next/link";
import config from "@/config";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const howItWorksSteps = [
  {
    title: "Share what you’re carrying",
    description:
      "A short questionnaire helps us understand what you’re going through, so you can find the right fit.",
    benefit: "Pick a therapist who fits you, not a one-size-fits-all queue.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
        />
      </svg>
    ),
  },
  {
    title: "Meet someone who gets it",
    description:
      "Verified therapists who meet you in private, 40-minute Google Meet sessions, from wherever you feel comfortable.",
    benefit: "Professional care without the clinic anxiety.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
        />
      </svg>
    ),
  },
  {
    title: "Build momentum — on your calendar",
    description:
      "Book sessions on your therapist’s calendar, use daily check-ins and guided habits between them, and lean on the community when you need it.",
    benefit: "Healing that flexes with your life — not against it.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5a2.25 2.25 0 002.25-2.25m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5a2.25 2.25 0 012.25 2.25v7.5"
        />
      </svg>
    ),
  },
];

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const FeaturesAccordion = () => {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div
        className="absolute inset-0 bg-[linear-gradient(180deg,#f7faf8_0%,#eef5f2_50%,#f4f7fb_100%)]"
        aria-hidden
      />
      <div
        className="absolute left-1/2 top-20 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-200/25 blur-3xl"
        aria-hidden
      />
      <div
        className="absolute bottom-20 right-0 h-48 w-48 rounded-full bg-sky-200/20 blur-3xl"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto mb-14 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-900/50">
            How {config.appName} works
          </p>
          <h2
            className={`${display.className} text-[1.875rem] font-medium leading-[1.15] tracking-tight text-[#1e2d2a] sm:text-4xl md:text-[2.65rem]`}
          >
            From “I can&apos;t do this alone” to{" "}
            <span className="text-emerald-800/90">real support</span> — fast.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#3d4f4c]/88 sm:text-lg">
            No cold clinics. No endless phone trees. Just a clear path from
            signup to someone in your corner — plus community when you want it.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-6 lg:gap-8"
        >
          {howItWorksSteps.map((step, index) => (
            <motion.div
              key={step.title}
              variants={item}
              className="group relative flex flex-col rounded-[1.75rem] border border-emerald-900/8 bg-white/85 p-7 shadow-[0_20px_50px_-20px_rgba(30,60,50,0.15)] backdrop-blur-sm transition hover:border-emerald-700/18 hover:shadow-[0_24px_60px_-20px_rgba(30,80,60,0.2)] sm:p-8"
            >
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-900/8 transition group-hover:bg-emerald-100/90">
                  {step.icon}
                </div>
                <span className="font-mono text-3xl font-semibold tabular-nums leading-none text-emerald-900/15 transition group-hover:text-emerald-800/25">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mb-3 text-xl font-semibold leading-snug text-[#1e2d2a] transition group-hover:text-emerald-900">
                {step.title}
              </h3>
              <p className="mb-4 flex-1 leading-relaxed text-[#3d4f4c]/88">
                {step.description}
              </p>
              <p className="rounded-xl border border-emerald-800/10 bg-emerald-50/80 px-4 py-3 text-sm font-medium leading-snug text-emerald-950/85">
                {step.benefit}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <p className="mx-auto mt-12 max-w-xl text-center text-sm leading-relaxed text-[#5c6e6a]/85">
          Ready to see plans and pricing?{" "}
          <Link
            href="/#pricing"
            className="font-semibold text-emerald-800 underline decoration-emerald-800/25 underline-offset-4 transition hover:decoration-emerald-800/80"
          >
            View pricing
          </Link>
          {" — "}pick what fits, then complete a short questionnaire at checkout.
        </p>
      </div>
    </section>
  );
};

export default FeaturesAccordion;
