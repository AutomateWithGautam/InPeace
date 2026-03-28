"use client"; // Mark this component as a Client Component
import { useRouter } from "next/navigation";

const ButtonCashfreeCheckout = ({ priceId }) => {
  const router = useRouter();

  const handleBuyNow = () => {
    // Save the selected priceId to session storage
    sessionStorage.setItem("selectedPriceId", priceId);
    // Redirect to the questionnaire page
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
};

export default ButtonCashfreeCheckout;