"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function Questionnaire() {
  const router = useRouter();
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [countries, setCountries] = useState();
  const [ageGroups, setAgeGroups] = useState();

  const questions = [
    {
      id: "country",
      question: "Which country are you in?",
      type: "select",
      options: countries,
    },
    {
      id: "age",
      question: "What is your age group?",
      type: "select",
      options: ageGroups,
    },
    {
      id: "gender",
      question: "What is your gender?",
      type: "radio",
      options: ["Male", "Female", "Non-binary", "Prefer not to say"],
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
      question: "Are you currently taking any medication for mental health issues?",
      type: "radio",
      options: ["Yes", "No"],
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
      options: ["Weekdays", "Weekends", "Mornings", "Afternoons", "Evenings"],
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
      id: "budget",
      question: "What is your budget for therapy?",
      type: "radio",
      options: ["$", "$$", "$$$"],
    },
    {
      id: "goal",
      question: "What do you hope to achieve from therapy?",
      type: "text",
    },
  ];

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch("https://restcountries.com/v3.1/all");
        const data = await response.json();
        const countryNames = data.map((country) => country.name.common);
        setCountries(countryNames);
      } catch (error) {
        console.error("Error fetching countries:", error);
        // Handle the error, e.g., set a default list of countries
        setCountries(["United States", "Canada", "United Kingdom", "Australia"]);
      }
    };

    const generateAgeGroups = () => {
      const groups = [];
      for (let i = 13; i <= 120; i += 5) {
        const group = `${i}-${i + 4}`;
        groups.push(group);
      }
      setAgeGroups(groups);
    };

    if (!countries) { 
      fetchCountries();
    }
    generateAgeGroups();
  }, [countries]);

  const handleAnswer = (id, value) => {
    setAnswers((prev) => ({...prev, [id]: value }));
  };

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      sessionStorage.setItem("questionnaireAnswers", JSON.stringify(answers));
      router.push("/user-info");
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-br from-[#FBE9D0] to-[#F8D4C2] font-inter">
      <Header />
      <div className="container mx-auto px-4 py-16 relative z-10">
        {/*... (Title, Subtitle, Progress Bar - same as before) */}

        {/* Question Card */}
        <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md mx-auto relative z-10">

          {/* Question */}
          <h2 className="text-2xl font-semibold mb-6 text-gray-800 text-center">
            {questions[step].question}
          </h2>

          {/* Input Fields */}
          <div>
            {questions[step].type === "text" && (
              <input
                type="text"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your answer"
                value={answers[questions[step].id] || ""}
                onChange={(e) =>
                  handleAnswer(questions[step].id, e.target.value)
                }
              />
            )}

            {questions[step].type === "select" && questions[step].options && ( // Add a check for options
              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={answers[questions[step].id] || ""}
                onChange={(e) => handleAnswer(questions[step].id, e.target.value)}
              >
                <option value="">Select an option</option>
                {questions[step].options.map((option) => ( // This will now only run if options exists
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            )}

            {questions[step].type === "checkbox" && (
              <div className="flex flex-col space-y-4">
                {questions[step].options.map((option) => (
                  <label key={option} className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      value={option}
                      className="mr-3 accent-blue-500"
                      checked={
                        answers[questions[step].id]?.includes(option) || false
                      }
                      onChange={(e) => {
                        const currentAnswers =
                          answers[questions[step].id] || "";
                        const isChecked = e.target.checked;
                        const updatedAnswers = isChecked
                        ? [...currentAnswers, option]
                        : currentAnswers.filter((ans) => ans!== option);
                        handleAnswer(questions[step].id, updatedAnswers);
                      }}
                    />
                    <span className="text-gray-800">{option}</span>
                  </label>
                ))}
              </div>
            )}

            {questions[step].type === "radio" && (
              <div className="flex flex-col space-y-4">
                {questions[step].options.map((option) => (
                  <label key={option} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name={questions[step].id}
                      value={option}
                      className="mr-3 accent-blue-500"
                      checked={answers[questions[step].id] === option}
                      onChange={(e) =>
                        handleAnswer(questions[step].id, e.target.value)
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
              className={`w-${
                step > 0? "1/2": "full"
              } py-3 rounded-lg text-white font-semibold transition-all duration-300 
              ${
                answers[questions[step].id] &&
                (questions[step].type!== "checkbox" ||
                  answers[questions[step].id].length > 0)
                ? "bg-blue-500 hover:bg-blue-600 shadow-md"
                : "bg-gray-400 cursor-not-allowed"
              }`}
              disabled={
              !answers[questions[step].id] ||
                (questions[step].type === "checkbox" &&
                  answers[questions[step].id].length === 0)
              }
            >
              {step < questions.length - 1? "Next": "Submit"}
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}