import Link from "next/link";
import { Fraunces } from "next/font/google";
import config from "@/config";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { HOW_IT_WORKS, TOPICS, TOPIC_FAQ } from "@/lib/seoTopics";
import { formatPlanPrice } from "@/lib/formatCurrency";

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const SITE = `https://${config.domainName}`;
const plans = config.stripe.plans;

function TherapistCard({ t }) {
  const name = `${t.firstName} ${t.lastName}`.trim();
  const tags = (t.specialties || []).filter((s) => s !== "Other").slice(0, 3);
  const lang = t.language === "Other" ? t.languageOther : t.language;
  return (
    <li>
      <Link
        href={`/therapist-profile/${t.id}`}
        className="flex h-full gap-4 rounded-3xl border border-emerald-900/8 bg-white/80 p-5 shadow-sm transition hover:border-emerald-700/25 hover:shadow-md"
      >
        {t.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={t.photoUrl} alt={name} width={64} height={64} loading="lazy" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
        ) : (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-xl font-semibold text-emerald-800">
            {name.charAt(0)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block font-semibold text-[#1e2d2a]">{name}</span>
          <span className="mt-0.5 block text-xs text-[#5c6e6a]">
            {[t.yearsOfExperience != null && `${t.yearsOfExperience} yrs experience`, lang].filter(Boolean).join(" · ")}
          </span>
          {tags.length > 0 && (
            <span className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((s) => (
                <span key={s} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                  {s}
                </span>
              ))}
            </span>
          )}
          <span className="mt-2 block text-xs font-semibold text-emerald-800">View profile →</span>
        </span>
      </Link>
    </li>
  );
}

/** A server-rendered landing page for one search topic (see lib/seoTopics.js). */
export default function TopicPage({ topic, therapists, matched }) {
  const url = `${SITE}/${topic.slug}`;
  const related = TOPICS.filter((t) => t.slug !== topic.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: topic.h1,
        serviceType: "Online therapy",
        description: topic.description,
        url,
        areaServed: { "@type": "Country", name: "India" },
        availableChannel: { "@type": "ServiceChannel", name: "Google Meet video call" },
        provider: { "@id": `${SITE}/#organization` },
        offers: plans.map((p) => ({
          "@type": "Offer",
          name: p.name,
          price: p.price,
          priceCurrency: p.currency || "INR",
          url: `${SITE}/pricing`,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: TOPIC_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Reliefy", item: SITE },
          { "@type": "ListItem", position: 2, name: topic.nav, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Header />
      <main className="bg-gradient-to-b from-[#f3f7f1] to-white text-[#1e2d2a]">
        <section className="mx-auto max-w-5xl px-4 pb-12 pt-14 sm:px-6 sm:pt-20">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-[#5c6e6a]">
            <Link href="/" className="hover:underline">Reliefy</Link> <span aria-hidden>›</span> {topic.nav}
          </nav>
          <h1 className={`${display.className} max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl`}>
            {topic.h1}
          </h1>
          <div className="mt-5 max-w-2xl space-y-3 text-base leading-relaxed text-[#3d4f4c] sm:text-lg">
            {topic.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#therapists" className="rounded-full bg-[#24382e] px-6 py-3 text-center text-sm font-semibold text-white hover:bg-[#1a2a22]">
              Meet the therapists
            </a>
            <Link href="/pricing" className="rounded-full border border-emerald-900/15 bg-white px-6 py-3 text-center text-sm font-semibold text-[#24382e] hover:border-emerald-900/30">
              See plans and prices
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
          <h2 className={`${display.className} text-2xl font-semibold sm:text-3xl`}>People often reach out when</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {topic.reasons.map((r) => (
              <li key={r} className="flex gap-3 rounded-2xl bg-white/80 p-4 text-[15px] shadow-sm ring-1 ring-emerald-900/5">
                <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                {r}
              </li>
            ))}
          </ul>
        </section>

        <section id="therapists" className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-14 sm:px-6">
          <h2 className={`${display.className} text-2xl font-semibold sm:text-3xl`}>
            {matched ? "Therapists you can book" : "Our therapists"}
          </h2>
          {!matched && topic.match && Object.keys(topic.match).length > 0 && (
            <p className="mt-2 text-sm text-[#5c6e6a]">
              We&apos;re still adding therapists for this. Meanwhile, any of our therapists can talk with you.
            </p>
          )}
          {therapists.length ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {therapists.map((t) => (
                <TherapistCard key={t.id} t={t} />
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[#5c6e6a]">
              Therapist profiles are loading. <Link href="/therapist-selection" className="font-semibold underline">Browse therapists</Link>.
            </p>
          )}
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
          <h2 className={`${display.className} text-2xl font-semibold sm:text-3xl`}>How it works</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map(([title, body], i) => (
              <li key={title} className="rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-emerald-900/5">
                <span className="text-xs font-semibold text-emerald-700">Step {i + 1}</span>
                <h3 className="mt-1 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5c6e6a]">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
          <h2 className={`${display.className} text-2xl font-semibold sm:text-3xl`}>Plans and prices</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {plans.map((p) => (
              <li key={p.priceId} className="rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-emerald-900/5">
                <h3 className="font-semibold">{p.name}</h3>
                <p className="mt-1 text-2xl font-semibold">
                  {formatPlanPrice(p.price, p.currency)}
                  {p.isSubscription && <span className="text-sm font-normal text-[#5c6e6a]"> /month</span>}
                </p>
                <p className="mt-1 text-sm text-[#5c6e6a]">{p.description}</p>
              </li>
            ))}
          </ul>
          <Link href="/pricing" className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline">
            Compare what each plan includes
          </Link>
        </section>

        <section className="mx-auto max-w-3xl px-4 pb-14 sm:px-6">
          <h2 className={`${display.className} text-2xl font-semibold sm:text-3xl`}>Questions</h2>
          <div className="mt-5 divide-y divide-emerald-900/10 rounded-3xl bg-white/80 shadow-sm ring-1 ring-emerald-900/5">
            {TOPIC_FAQ.map(([q, a]) => (
              <details key={q} className="group px-5 py-4">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">
                  {q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[#3d4f4c]">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
          <p className="rounded-2xl border border-amber-200/60 bg-amber-50 px-4 py-3 text-sm text-amber-950/85">
            <strong className="font-semibold">Not a crisis service.</strong> If you are in immediate danger or having
            suicidal thoughts, call Tele-MANAS <a href="tel:14416" className="font-semibold underline">14416</a> (free, 24×7)
            or <a href="tel:112" className="font-semibold underline">112</a>.
          </p>
          <h2 className="mt-10 text-sm font-semibold uppercase tracking-wider text-[#5c6e6a]">Also on Reliefy</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {related.map((t) => (
              <li key={t.slug}>
                <Link href={`/${t.slug}`} className="inline-block rounded-full bg-white px-4 py-2 text-sm text-[#24382e] shadow-sm ring-1 ring-emerald-900/10 hover:ring-emerald-900/25">
                  {t.nav}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/pricing" className="inline-block rounded-full bg-white px-4 py-2 text-sm text-[#24382e] shadow-sm ring-1 ring-emerald-900/10 hover:ring-emerald-900/25">
                Pricing
              </Link>
            </li>
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
