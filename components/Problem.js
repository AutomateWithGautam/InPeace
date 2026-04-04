import { Fraunces } from "next/font/google";
import config from "@/config";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const PROOF_POINTS = [
  { k: "~1B+", t: "live with a mental health condition", s: "WHO" },
  { k: "75%+", t: "who need care may never get it", s: "Care gap" },
  { k: "Leading", t: "cause of disability worldwide", s: "Global burden" },
];

const JourneyStep = ({ icon, title, body }) => (
  <div className="flex flex-col items-center gap-3 text-center">
    <div
      className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-[0_8px_24px_-12px_rgba(30,60,50,0.18)] ring-1 ring-emerald-900/[0.06]"
      aria-hidden
    >
      {icon}
    </div>
    <h3 className="text-[15px] font-semibold leading-snug text-[#1e2d2a] sm:text-base">
      {title}
    </h3>
    <p className="max-w-[220px] text-sm leading-relaxed text-[#3d4f4c]/88">
      {body}
    </p>
  </div>
);

const Arrow = ({ className = "" }) => (
  <div className={`flex shrink-0 text-emerald-700/25 ${className}`} aria-hidden>
    <svg
      className="h-6 w-6 md:h-5 md:w-5 md:rotate-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z" />
    </svg>
  </div>
);

const Problem = () => {
  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      <div
        className="absolute inset-0 bg-[linear-gradient(165deg,#f7faf8_0%,#f0f5f3_38%,#eef4f8_100%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-20 top-1/3 h-64 w-64 rounded-full bg-sky-200/30 blur-3xl"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-5xl px-6 sm:px-8">
        {/* Lead: problem in plain language */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-900/50">
            Why {config.appName}
          </p>
          <h2
            className={`${display.className} text-[1.75rem] font-medium leading-[1.2] tracking-tight text-[#1e2d2a] sm:text-3xl md:text-[2.35rem]`}
          >
            The need is{" "}
            <span className="text-emerald-800/95">real</span>
            <span className="text-[#1e2d2a]/70"> — </span>
            support shouldn&apos;t be rare.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#3d4f4c]/90 sm:text-base">
            Stress and burnout don&apos;t wait for office hours. Too many people
            still face waitlists, cost, or stigma when they reach out.
          </p>
        </div>

        {/* Emotional hook first: relatable journey */}
        <div className="mx-auto mt-12 max-w-4xl md:mt-14">
          <p className="mb-8 text-center text-xs font-semibold uppercase tracking-[0.2em] text-emerald-900/45">
            Sound familiar?
          </p>
          <div className="flex flex-col items-center justify-center gap-8 md:flex-row md:items-start md:gap-5 lg:gap-8">
            <JourneyStep
              icon={
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                  />
                </svg>
              }
              title="Running on empty"
              body="A lot on your plate — and nowhere that feels safe to unload."
            />
            <Arrow className="rotate-90 md:rotate-0" />
            <JourneyStep
              icon={
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
              title="Help feels far away"
              body="Waitlists, cost, or fear of judgment — so it&apos;s easier to stay quiet."
            />
            <Arrow className="rotate-90 md:rotate-0" />
            <JourneyStep
              icon={
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                </svg>
              }
              title="You still deserve care"
              body="Support that fits your life — online, private, at your pace."
            />
          </div>
        </div>

        {/* Proof: one compact strip (no methodology essay) */}
        <div className="mx-auto mt-14 max-w-4xl md:mt-16">
          <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.18em] text-emerald-900/40">
            You&apos;re not alone in this
          </p>
          <div className="grid gap-4 rounded-2xl border border-emerald-900/[0.07] bg-white/75 px-5 py-6 shadow-[0_16px_40px_-24px_rgba(25,55,45,0.18)] ring-1 ring-white/50 backdrop-blur-sm sm:grid-cols-3 sm:gap-3 sm:px-6 sm:py-7">
            {PROOF_POINTS.map((p, i) => (
              <div
                key={p.t}
                className={`text-center sm:text-left ${i > 0 ? "border-t border-emerald-900/[0.07] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0" : ""}`}
              >
                <p className="font-mono text-xl font-semibold tabular-nums text-emerald-900 sm:text-2xl">
                  {p.k}
                </p>
                <p className="mt-1 text-sm leading-snug text-[#1e2d2a]/88">{p.t}</p>
                <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wider text-[#5c6e6a]/60">
                  {p.s}
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-[11px] leading-relaxed text-[#5c6e6a]/78">
          Figures reflect global public-health research (e.g. WHO).{" "}
          <a
            href="https://sapienlabs.org/mhq/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-800/95 underline decoration-emerald-800/20 underline-offset-2"
          >
            Mind-health indices
          </a>{" "}
          from groups like Sapien Labs show similar strain in surveys — not a diagnosis.
          In crisis, contact emergency services or a crisis line.
        </p>
      </div>
    </section>
  );
};

export default Problem;
