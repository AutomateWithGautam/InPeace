import { Fraunces } from "next/font/google";
import config from "@/config";

// Shared look for the homepage sections.
export const display = Fraunces({ subsets: ["latin"], display: "swap" });

export const C = {
  ink: "#1e2d2a",
  body: "#46574f",
  forest: "#1d382f",
  cream: "#f8f4ec",
};

const starter = config.stripe.plans.find((p) => p.name === "Starter Care");
export const sessionFrom = starter ? `₹${starter.price.toLocaleString("en-IN")}` : null;

export const Eyebrow = ({ children, light = false }) => (
  <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${light ? "text-[#c9dcc4]" : "text-emerald-800/70"}`}>
    {children}
  </p>
);

export const Check = ({ className = "h-3.5 w-3.5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
