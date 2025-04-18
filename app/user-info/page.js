"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Head from "next/head";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function UserInfo() {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState({
    nickname: "",
    email: "",
    confirmEmail: "",
    password: "",
    phone: "",
  });
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [phoneError, setPhoneError] = useState(false);

  const handleSubmit = async () => {
    if (userInfo.email !== userInfo.confirmEmail) {
      setEmailError(true);
      return;
    }
    if (userInfo.password.length < 6) {
      setPasswordError(true);
      return;
    }

    sessionStorage.setItem("userInfo", JSON.stringify(userInfo));

    const selectedPriceId = sessionStorage.getItem("selectedPriceId");
    const questionnaireAnswers = JSON.parse(
      sessionStorage.getItem("questionnaireAnswers")
    );

    const response = await fetch("/api/cashfree/create-checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        priceId: selectedPriceId,
        userInfo,
        questionnaireAnswers,
        successUrl: `${window.location.origin}/dashboard`,
        cancelUrl: `${window.location.origin}/cancel`,
      }),
    });

    const { url } = await response.json();

    if (url) {
      window.location.href = url;
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-inter bg-gradient-to-br from-[#FBE9D0] to-[#F8D4C2]">
      <Header />

      <main className="flex-grow flex flex-col items-center justify-center px-6 py-12 md:px-8 lg:px-12">
        <Head>
          <title>Complete Your Details</title>
          <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/apercu" />
        </Head>

        <div className="text-center w-full mb-8">
          <h1 className="text-4xl md:text-5xl font-semibold text-gray-800 leading-tight mb-4">
            You've completed the questionnaire!
          </h1>
          <p className="text-gray-600 text-lg md:text-xl">
            Almost done! Just a few more details.
          </p>
        </div>

        <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
          <div className="mb-6">
            <label htmlFor="nickname" className="block text-gray-700 font-medium mb-2">
              Nickname (Optional)
            </label>
            <input
              type="text"
              id="nickname"
              placeholder="Your nickname"
              value={userInfo.nickname}
              onChange={(e) => setUserInfo({ ...userInfo, nickname: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            />
            <p className="text-gray-500 text-sm mt-1">
              For added privacy, you can use a nickname.
            </p>
          </div>

          <div className="mb-6">
            <label htmlFor="email" className="block text-gray-700 font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              placeholder="Your email address"
              value={userInfo.email}
              onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all ${
                emailError ? "border-red-500" : "border-gray-300"
              }`}
            />
            {emailError && (
              <p className="text-red-500 text-sm mt-1">
                Emails do not match or are invalid.
              </p>
            )}
          </div>

          <div className="mb-6">
            <label htmlFor="confirmEmail" className="block text-gray-700 font-medium mb-2">
              Confirm Email
            </label>
            <input
              type="email"
              id="confirmEmail"
              placeholder="Confirm your email address"
              value={userInfo.confirmEmail}
              onChange={(e) => setUserInfo({ ...userInfo, confirmEmail: e.target.value })}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all ${
                emailError ? "border-red-500" : "border-gray-300"
              }`}
            />
            {emailError && (
              <p className="text-red-500 text-sm mt-1">
                Emails do not match or are invalid.
              </p>
            )}
          </div>

          <div className="mb-6">
            <label htmlFor="phone" className="block text-gray-700 font-medium mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              placeholder="Your phone number"
              value={userInfo.phone}
              onChange={(e) => setUserInfo({ ...userInfo, phone: e.target.value })}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all ${
                phoneError ? "border-red-500" : "border-gray-300"
              }`}
            />
            {phoneError && (
              <p className="text-red-500 text-sm mt-1">Invalid phone number.</p>
            )}
          </div>

          <div className="mb-6">
            <label htmlFor="password" className="block text-gray-700 font-medium mb-2">
              Create Password
            </label>
            <input
              type="password"
              id="password"
              placeholder="Your password"
              value={userInfo.password}
              onChange={(e) => setUserInfo({ ...userInfo, password: e.target.value })}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all ${
                passwordError ? "border-red-500" : "border-gray-300"
              }`}
            />
            {passwordError && (
              <p className="text-red-500 text-sm mt-1">
                Password must be at least 6 characters.
              </p>
            )}
          </div>

          <div className="mb-6 flex items-center">
            <input
              type="checkbox"
              id="terms"
              checked={termsAgreed}
              onChange={(e) => setTermsAgreed(e.target.checked)}
              className="mr-3 accent-blue-500"
            />
            <label htmlFor="terms" className="text-gray-700 text-sm">
              I agree to the{" "}
              <a href="#" className="text-blue-500 hover:underline">
                terms and conditions
              </a>{" "}
              and{" "}
              <a href="#" className="text-blue-500 hover:underline">
                privacy policy
              </a>
            </label>
          </div>

          <button
            onClick={handleSubmit}
            className="w-full py-3 rounded-lg text-white font-semibold bg-blue-500 hover:bg-blue-600 shadow-md transition-all"
          >
            Continue to Payment
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}