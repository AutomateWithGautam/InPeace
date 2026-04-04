"use client";

import { useRouter } from "next/navigation";

export default function ButtonCashfreeCheckout({ priceId }) {
  const router = useRouter();

  const handleBuyNow = () => {
    sessionStorage.setItem("selectedPriceId", priceId);
    router.push("/questionnaire");
  };

  return (
    <button
      type="button"
      onClick={handleBuyNow}
      className="btn btn-primary w-full rounded-full border-0 shadow-md shadow-primary/20"
    >
      Buy now
    </button>
  );
}
