"use client";
import { useState, useEffect } from "react";
import { load } from "@cashfreepayments/cashfree-js";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import config from "@/config";

const COUNTRY_CODES = [
  { code: "+91", label: "IN +91" },
  { code: "+1", label: "US +1" },
  { code: "+44", label: "UK +44" },
  { code: "+61", label: "AU +61" },
  { code: "+86", label: "CN +86" },
  { code: "+81", label: "JP +81" },
  { code: "+82", label: "KR +82" },
  { code: "+66", label: "TH +66" },
  { code: "+84", label: "VN +84" },
  { code: "+60", label: "MY +60" },
  { code: "+62", label: "ID +62" },
  { code: "+94", label: "LK +94" },
  { code: "+65", label: "SG +65" },
  { code: "+852", label: "HK +852" },
  { code: "+886", label: "TW +886" },
  { code: "+63", label: "PH +63" },
  { code: "+971", label: "AE +971" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+39", label: "IT +39" },
];

const buildQuestions = (countries, ageGroups) => {
  const countryQ = {
    id: "country",
    question: "Which country are you in?",
    type: "select",
    options: countries,
  };
  const ageQ = {
    id: "age",
    question: "What is your age group?",
    type: "select",
    options: ageGroups,
  };
  const contactQuestions = [
    { id: "email", question: "What's your email address?", type: "email" },
    { id: "phone", question: "What's your phone number?", type: "tel" },
  ];

  return {
    "Community Care": [
      countryQ,
      {
        id: "joiningReason",
        question: "What best describes why you're joining?",
        type: "radio",
        options: [
          "Stress / burnout",
          "Anxiety",
          "Relationships",
          "Feeling low",
          "Just need a safe space",
        ],
      },
      {
        id: "currentFeeling",
        question: "How are you feeling right now?",
        type: "radio",
        options: ["Okay", "Overwhelmed", "Anxious", "Exhausted"],
      },
      {
        id: "openToTherapist",
        question: "Are you open to talking to a coach or therapist later?",
        type: "radio",
        options: ["Yes", "Maybe", "Not right now"],
        optional: true,
      },
      ...contactQuestions,
    ],

    "Starter Care": [
      countryQ,
      ageQ,
      {
        id: "primaryConcern",
        question: "What is your primary concern? (pick up to 2)",
        type: "checkbox",
        options: [
          "Stress / burnout",
          "Anxiety",
          "Relationships",
          "Low mood",
          "Career issues",
        ],
        maxSelect: 2,
      },
      {
        id: "therapyExperience",
        question: "Have you been in therapy before?",
        type: "radio",
        options: ["Yes", "No"],
      },
      {
        id: "sessionGoal",
        question: "What do you hope to get from this session?",
        type: "text",
      },
      {
        id: "communicationPreference",
        question: "How do you prefer to communicate?",
        type: "radio",
        options: ["Video", "Audio", "Chat"],
      },
      {
        id: "language",
        question: "Which language do you prefer?",
        type: "text",
      },
      {
        id: "therapistPreference",
        question: "Any therapist gender preference?",
        type: "radio",
        options: ["No Preference", "Male", "Female", "Non-binary"],
        optional: true,
      },
      ...contactQuestions,
    ],

    "Advanced Care": [
      countryQ,
      ageQ,
      {
        id: "gender",
        question: "What is your gender?",
        type: "radio",
        options: ["Male", "Female", "Non-binary", "Prefer not to say"],
        optional: true,
      },
      {
        id: "therapyNeeds",
        question: "What are your primary therapy needs?",
        type: "checkbox",
        options: [
          "Stress",
          "Anxiety",
          "Depression",
          "Relationship Issues",
          "Self-Esteem",
          "Family Conflict",
          "Grief",
          "Other",
        ],
      },
      {
        id: "therapyExperience",
        question: "Have you been in therapy before?",
        type: "radio",
        options: ["Yes", "No"],
      },
      {
        id: "medication",
        question:
          "Are you currently taking any medication for mental health issues?",
        type: "radio",
        options: ["Yes", "No"],
        disclaimer:
          "This information helps us match you with the right therapist. We do not provide medical advice or diagnosis.",
      },
      {
        id: "communicationPreference",
        question: "How do you prefer to communicate with a therapist?",
        type: "radio",
        options: ["Video Calls", "Phone Calls", "Messaging", "No preference"],
      },
      {
        id: "availability",
        question: "What days are you available for therapy sessions?",
        type: "checkbox",
        options: [
          "Weekdays",
          "Weekends",
          "Mornings",
          "Afternoons",
          "Evenings",
        ],
      },
      {
        id: "language",
        question: "Which language do you prefer for therapy?",
        type: "text",
      },
      {
        id: "therapistPreference",
        question: "Do you have a preference for a therapist's gender?",
        type: "radio",
        options: ["No Preference", "Male", "Female", "Non-binary"],
      },
      {
        id: "goal",
        question:
          "If therapy was helpful, what would feel different in your life after 1–2 months?",
        type: "text",
      },
      ...contactQuestions,
    ],
  };
};

export default function Questionnaire() {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [countries, setCountries] = useState();
  const [ageGroups, setAgeGroups] = useState();
  const [planName, setPlanName] = useState(null);
  const [loading, setLoading] = useState(false);
  const [phoneCode, setPhoneCode] = useState("+91");

  useEffect(() => {
    const priceId = sessionStorage.getItem("selectedPriceId");
    const plan = config.stripe.plans.find((p) => p.priceId === priceId);
    setPlanName(plan?.name || "Advanced Care");

    const fetchCountries = async () => {
      try {
        const response = await fetch("https://restcountries.com/v3.1/all");
        const data = await response.json();
        const countryNames = data.map((country) => country.name.common).sort();
        setCountries(countryNames);
      } catch (error) {
        console.error("Error fetching countries:", error);
        setCountries(["India", "Canada", "United Kingdom", "Australia" , "United States", "China", "Japan", "Korea", "Thailand", "Vietnam", "Malaysia", "Indonesia", "Srilanka", "Singapore", "Hong Kong", "Taiwan","Philippines", "Other"]);
      }
    };

    const generateAgeGroups = () => {
      setAgeGroups([
        "13–17",
        "18–24",
        "25–34",
        "35–44",
        "45–54",
        "55–64",
        "65+",
      ]);
    };

    if (!countries) fetchCountries();
    generateAgeGroups();
  }, [countries]);

  const allQuestions = buildQuestions(countries, ageGroups);
  const questions = allQuestions[planName] || allQuestions["Advanced Care"];
  const current = questions[step];

  const handleAnswer = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleNext = async () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    try {
      const { email, phone, ...questionnaireAnswers } = answers;
      const priceId = sessionStorage.getItem("selectedPriceId");
      const fullPhone = `${phoneCode}${phone}`;

      const response = await fetch("/api/cashfree/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceId,
          userInfo: { email, phone: fullPhone },
          questionnaireAnswers,
          successUrl: `${window.location.origin}/dashboard`,
          cancelUrl: `${window.location.origin}/cancel`,
        }),
      });

      const data = await response.json();

      if (data.type === "subscription") {
        const cashfreeEnv =
          process.env.NEXT_PUBLIC_CASHFREE_ENVIRONMENT === "PRODUCTION"
            ? "production"
            : "sandbox";
        const cashfree = await load({ mode: cashfreeEnv });
        await cashfree.subscriptionsCheckout({
          subsSessionId: data.subscriptionSessionId,
          redirectTarget: "_self",
        });
      } else if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Payment error:", error);
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  if (!planName) return null;

  const hasAnswer =
    answers[current.id] &&
    (current.type !== "checkbox" || answers[current.id].length > 0);
  const canProceed = current.optional || hasAnswer;

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-br from-[#FBE9D0] to-[#F8D4C2] font-inter">
      <Header />
      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md mx-auto relative z-10">
          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-500 mb-1">
              <span>
                Question {step + 1} of {questions.length}
              </span>
              <span>{planName}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${((step + 1) / questions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Disclaimer (shown above question if present) */}
          {current.disclaimer && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-sm text-blue-700">
              {current.disclaimer}
            </div>
          )}

          {/* Question */}
          <h2 className="text-2xl font-semibold mb-6 text-gray-800 text-center">
            {current.question}
            {current.optional && (
              <span className="text-sm font-normal text-gray-400 ml-2">
                (Optional)
              </span>
            )}
          </h2>

          {/* Input Fields */}
          <div>
            {(current.type === "text" || current.type === "email") && (
              <input
                type={current.type}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={
                  current.type === "email"
                    ? "you@example.com"
                    : "Enter your answer"
                }
                value={answers[current.id] || ""}
                onChange={(e) => handleAnswer(current.id, e.target.value)}
              />
            )}

            {current.type === "tel" && (
              <div className="flex gap-2">
                <select
                  className="w-28 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value)}
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your phone number"
                  value={answers[current.id] || ""}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^\d]/g, "");
                    handleAnswer(current.id, digits);
                  }}
                />
              </div>
            )}

            {current.type === "select" && current.options && (
              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={answers[current.id] || ""}
                onChange={(e) => handleAnswer(current.id, e.target.value)}
              >
                <option value="">Select an option</option>
                {current.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            )}

            {current.type === "checkbox" && (
              <div className="flex flex-col space-y-4">
                {current.options.map((option) => {
                  const selected = answers[current.id] || [];
                  const isChecked = selected.includes(option);
                  const atMax =
                    current.maxSelect && selected.length >= current.maxSelect;

                  return (
                    <label
                      key={option}
                      className={`flex items-center cursor-pointer ${
                        !isChecked && atMax ? "opacity-50" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        value={option}
                        className="mr-3 accent-blue-500"
                        checked={isChecked}
                        disabled={!isChecked && atMax}
                        onChange={(e) => {
                          const updatedAnswers = e.target.checked
                            ? [...selected, option]
                            : selected.filter((ans) => ans !== option);
                          handleAnswer(current.id, updatedAnswers);
                        }}
                      />
                      <span className="text-gray-800">{option}</span>
                    </label>
                  );
                })}
                {current.maxSelect && (
                  <p className="text-xs text-gray-400">
                    Select up to {current.maxSelect}
                  </p>
                )}
              </div>
            )}

            {current.type === "radio" && (
              <div className="flex flex-col space-y-4">
                {current.options.map((option) => (
                  <label
                    key={option}
                    className="flex items-center cursor-pointer"
                  >
                    <input
                      type="radio"
                      name={current.id}
                      value={option}
                      className="mr-3 accent-blue-500"
                      checked={answers[current.id] === option}
                      onChange={(e) =>
                        handleAnswer(current.id, e.target.value)
                      }
                    />
                    <span className="text-gray-800">{option}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-4 mt-8">
            {step > 0 && (
              <button
                onClick={handleBack}
                className="w-1/2 py-3 rounded-lg text-gray-700 bg-gray-200 hover:bg-gray-300 transition-all"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className={`${
                step > 0 ? "w-1/2" : "w-full"
              } py-3 rounded-lg text-white font-semibold transition-all duration-300 ${
                canProceed && !loading
                  ? "bg-blue-500 hover:bg-blue-600 shadow-md"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
              disabled={!canProceed || loading}
            >
              {loading
                ? "Processing..."
                : step < questions.length - 1
                ? current.optional && !hasAnswer
                  ? "Skip"
                  : "Next"
                : "Continue to Payment"}
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
