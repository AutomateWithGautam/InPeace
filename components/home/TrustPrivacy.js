import Link from "next/link";
import { display, Eyebrow, Check } from "./theme";
import Reveal from "@/components/motion/Reveal";

const CHECKS = [
  "Their qualification and registration (for example RCI or a medical council)",
  "A copy of their licence or certificate",
  "A review by our team before their profile goes live",
];

const PRIVACY = [
  { title: "Private, one-to-one", body: "Sessions are just you and your therapist, on a private Google Meet link." },
  { title: "Your answers stay with your therapist", body: "Your questionnaire goes to the therapist you book, so you don't repeat yourself." },
  { title: "Your check-ins are yours", body: "Your therapist sees your mood check-ins only if you choose to share them." },
  { title: "We never sell your data", body: "Not to advertisers, not to anyone.", link: true },
];

export default function TrustPrivacy() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <Eyebrow>Who you&apos;ll talk to</Eyebrow>
          <h2 className={`${display.className} mt-4 text-3xl font-medium leading-tight text-[#1e2d2a] sm:text-[2.4rem]`}>
            Real, qualified therapists. We check every one.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#46574f]">
            Anyone can call themselves a therapist online. Before a therapist can see members on Reliefy, we check:
          </p>
          <ul className="mt-6 space-y-3">
            {CHECKS.map((c) => (
              <li key={c} className="flex items-start gap-3 text-[15px] text-[#1e2d2a]">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                  <Check />
                </span>
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[15px] leading-relaxed text-[#46574f]">
            Then you choose. Every profile shows what they help with, their languages and their experience.
          </p>
        </Reveal>

        <Reveal delay={120} className="rounded-[2rem] bg-[#f8f4ec] p-7 ring-1 ring-[#eadfca] sm:p-9">
          <Eyebrow>Your privacy</Eyebrow>
          <h3 className={`${display.className} mt-3 text-2xl text-[#1e2d2a] sm:text-[1.75rem]`}>What you share here stays safe.</h3>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            {PRIVACY.map((p) => (
              <div key={p.title}>
                <dt className="font-semibold text-[#1e2d2a]">{p.title}</dt>
                <dd className="mt-1 text-[15px] leading-relaxed text-[#46574f]">
                  {p.body}
                  {p.link && (
                    <>
                      {" "}
                      <Link href="/privacy-policy" className="font-medium text-emerald-800 underline underline-offset-2">
                        Our privacy policy
                      </Link>
                    </>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
