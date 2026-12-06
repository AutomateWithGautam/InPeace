import { getSEOTags } from "@/libs/seo";
import { Suspense } from "react";
import Header from "@/components/Header";
import HomeHero from "@/components/home/HomeHero";
import ProductShowcase from "@/components/home/ProductShowcase";
import Familiar from "@/components/home/Familiar";
import HowItWorks from "@/components/home/HowItWorks";
import BetweenSessions from "@/components/home/BetweenSessions";
import TrustPrivacy from "@/components/home/TrustPrivacy";
import FinalCTA from "@/components/home/FinalCTA";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import StructuredData from "@/components/StructuredData";
import Footer from "@/components/Footer";

function PricingFallback() {
  return (
    <section className="scroll-mt-20 py-24" aria-label="Loading pricing">
      <div className="mx-auto h-80 max-w-6xl animate-pulse rounded-3xl bg-emerald-900/[0.04]" />
    </section>
  );
}

export const metadata = getSEOTags({
  title: "Online Therapy with Licensed Therapists | Reliefy",
  canonicalUrlRelative: "/",
});

export default function Home() {
  return (
    <>
      <StructuredData />
      <Header />
      <main className="min-h-screen">
        <HomeHero />
        <ProductShowcase />
        <Familiar />
        <HowItWorks />
        <BetweenSessions />
        <TrustPrivacy />
        <Suspense fallback={<PricingFallback />}>
          <Pricing />
        </Suspense>
        <FAQ />
        <FinalCTA />
      </main>
      <div className="border-y border-amber-200/40 bg-gradient-to-r from-amber-50/95 via-amber-100/50 to-amber-50/95 px-4 py-3 text-center text-sm leading-relaxed text-amber-950/85">
        <strong className="font-semibold">Not a crisis service.</strong> If you are in
        immediate danger or having suicidal thoughts, call your local emergency number now. In India, call
        Tele-MANAS <a href="tel:14416" className="font-semibold underline">14416</a> (free, 24×7) or{" "}
        <a href="tel:112" className="font-semibold underline">112</a>. Elsewhere, find a free helpline at{" "}
        <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline">findahelpline.com</a>.
      </div>
      <Footer />
    </>
  );
}
