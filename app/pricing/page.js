import { Suspense } from "react";
import config from "@/config";
import { getSEOTags } from "@/libs/seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import JsonLd from "@/components/JsonLd";

const SITE = `https://${config.domainName}`;

export const metadata = getSEOTags({
  title: "Pricing: Online Therapy from ₹1,200 a Session | Reliefy",
  description:
    "Reliefy plans in rupees: Community Care ₹79/month, a single 40-minute therapy session for ₹1,200, or Advanced Care ₹4,000/month for 3 sessions with the same therapist.",
  canonicalUrlRelative: "/pricing",
});

export default function PricingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Reliefy plans",
    url: `${SITE}/pricing`,
    itemListElement: config.stripe.plans.map((p) => ({
      "@type": "Offer",
      name: p.name,
      description: p.description,
      price: p.price,
      priceCurrency: p.currency || "INR",
      seller: { "@id": `${SITE}/#organization` },
    })),
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <Header />
      <main className="min-h-screen pt-6">
        <h1 className="sr-only">Reliefy plans and prices</h1>
        <Suspense fallback={<div className="mx-auto my-24 h-80 max-w-6xl animate-pulse rounded-3xl bg-emerald-900/[0.04]" />}>
          <Pricing />
        </Suspense>
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
