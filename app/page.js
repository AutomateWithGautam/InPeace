import { Suspense } from 'react'
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Problem from "@/components/Problem";
import FeaturesAccordion from "@/components/FeaturesAccordion";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Suspense>
        <Header />
      </Suspense>
      <main>
        <Hero />
        <Problem />
        <FeaturesAccordion />
        <Pricing />
        <FAQ />
      </main>
      <div className="bg-gray-100 text-center py-3 px-4 text-sm text-gray-600">
        Reliefy is not a crisis service. If you are in immediate danger or
        experiencing suicidal thoughts, please contact your local emergency
        services.
      </div>
      <Footer />
    </>
  );
}