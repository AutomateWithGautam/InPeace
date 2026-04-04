import { Suspense } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Problem from "@/components/Problem";
import FeaturesAccordion from "@/components/FeaturesAccordion";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";

function PricingFallback() {
  return (
    <section className="scroll-mt-20 py-24" aria-label="Loading pricing">
      <div className="mx-auto h-80 max-w-6xl animate-pulse rounded-3xl bg-emerald-900/[0.04]" />
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Suspense>
        <Header />
      </Suspense>
      <main className="min-h-screen">
        <Hero />
        <Problem />
        <FeaturesAccordion />
        <Suspense fallback={<PricingFallback />}>
          <Pricing />
        </Suspense>
        <FAQ />
      </main>
      <div className="border-y border-amber-200/40 bg-gradient-to-r from-amber-50/95 via-amber-100/50 to-amber-50/95 px-4 py-3 text-center text-sm leading-relaxed text-amber-950/85">
        <strong className="font-semibold">Not a crisis service.</strong> If you are in
        immediate danger or experiencing suicidal thoughts, please contact your local
        emergency services or a crisis helpline.
      </div>
      <Footer />
    </>
  );
}
