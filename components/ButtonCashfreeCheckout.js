"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function ButtonCashfreeCheckout({ priceId, variant = "default" }) {
  const router = useRouter();

  const handleBuyNow = () => {
    sessionStorage.setItem("selectedPriceId", priceId);
    router.push("/questionnaire");
  };

  const isDark = variant === "dark";

  return (
    <motion.button
      type="button"
      onClick={handleBuyNow}
      whileHover={{ scale: 1.02, transition: { duration: 0.25, ease: "easeOut" } }}
      whileTap={{ scale: 0.975 }}
      className={`group relative w-full overflow-hidden rounded-xl py-3.5 text-[13px] font-bold tracking-[0.02em] transition-all duration-300 ${
        isDark
          ? "bg-white text-[#1a2b28] shadow-[0_2px_10px_rgba(255,255,255,0.15)] hover:shadow-[0_6px_20px_rgba(255,255,255,0.2)]"
          : "bg-[#1a2b28] text-white shadow-[0_2px_10px_rgba(26,43,40,0.12)] hover:bg-[#243834] hover:shadow-[0_8px_24px_rgba(26,43,40,0.18)]"
      }`}
    >
      <span className={`absolute inset-0 translate-x-[-110%] transition-transform duration-[600ms] ease-out group-hover:translate-x-[110%] ${
        isDark ? "bg-gradient-to-r from-transparent via-[#1a2b28]/[0.04] to-transparent" : "bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
      }`} />
      <span className="relative inline-flex items-center justify-center gap-2">
        Get Started
        <svg
          className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </span>
    </motion.button>
  );
}
