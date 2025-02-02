"use client"; // Mark this component as a Client Component
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UserInfo() {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const handleSubmit = async () => {
    // Save user info to session storage
    sessionStorage.setItem("userInfo", JSON.stringify(userInfo));

    // Retrieve data from session storage
    const selectedPriceId = sessionStorage.getItem("selectedPriceId");
    const questionnaireAnswers = JSON.parse(
      sessionStorage.getItem("questionnaireAnswers")
    );

    // Call the Cashfree API to create a payment session
    const response = await fetch("/api/cashfree/create-checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        priceId: selectedPriceId,
        userInfo,
        questionnaireAnswers,
        successUrl: `${window.location.origin}/success`,
        cancelUrl: `${window.location.origin}/cancel`,
      }),
    });

    const { url } = await response.json();

    if (url) {
      window.location.href = url; // Redirect to Cashfree payment page
    }
  };

  return (
    <div className="container">
      <h1>Tell us a bit about yourself</h1>
      <input
        type="text"
        placeholder="First Name"
        value={userInfo.firstName}
        onChange={(e) =>
          setUserInfo({ ...userInfo, firstName: e.target.value })
        }
      />
      <input
        type="text"
        placeholder="Last Name"
        value={userInfo.lastName}
        onChange={(e) =>
          setUserInfo({ ...userInfo, lastName: e.target.value })
        }
      />
      <input
        type="email"
        placeholder="Email"
        value={userInfo.email}
        onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
      />
      <input
        type="tel"
        placeholder="Phone"
        value={userInfo.phone}
        onChange={(e) => setUserInfo({ ...userInfo, phone: e.target.value })}
      />
      <button onClick={handleSubmit}>Submit</button>
    </div>
  );
}