"use client"; // Add this line at the top

const ButtonCheckout = ({ priceId }) => {
  const handleCheckout = async () => {
    const response = await fetch("/api/cashfree/create-checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        priceId,
        successUrl: `${window.location.origin}/dashboard`,
        cancelUrl: `${window.location.origin}/cancel`,
      }),
    });

    const { url } = await response.json();
    window.location.href = url;
  };

  return (
    <button onClick={handleCheckout} className="your-button-styles">
      Buy Now
    </button>
  );
};

export default ButtonCheckout;