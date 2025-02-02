"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Head from "next/head";

export default function Questionnaire() {
  const router = useRouter();
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);

  const questions = [
    {
      id: "country",
      question: "Which country are you in?",
      type: "text",
    },
    {
      id: "therapyNeeds",
      question: "What are your primary therapy needs?",
      type: "checkbox",
      options: ["Stress", "Anxiety", "Depression", "Relationship Issues"],
    },
    {
      id: "preferredCommunication",
      question: "How do you prefer to communicate?",
      type: "radio",
      options: ["Video Calls", "Phone Calls", "Chat/Messaging"],
    },
  ];

  const handleAnswer = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      sessionStorage.setItem("questionnaireAnswers", JSON.stringify(answers));
      router.push("/user-info");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
      {/* Include Apercu font */}
      <Head>
        <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/apercu" />
      </Head>

      {/* HEADER TEXT */}
      <div className="text-center mb-8 max-w-3xl w-full">
        <h1 className="text-4xl md:text-4xl font-semibold text-gray-800 leading-tight font-aperçu mb-4">
          Help us match you to the right therapist
        </h1>
        <div className="text-gray-600 text-lg md:text-xl leading-relaxed font-aperçu">
          <p>These questions are designed to match you to a licensed therapist based on your therapy needs and personal preferences.</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-md bg-gray-300 rounded-full h-2 mb-6">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all"
          style={{ width: `${((step + 1) / questions.length) * 100}%` }}
        ></div>
      </div>

      {/* Question Card */}
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md text-center">
        <h2 className="text-xl font-semibold mb-6 text-gray-800">
          {questions[step].question}
        </h2>

        {/* Render input fields based on question type */}
        {questions[step].type === "text" && (
          <input
            type="text"
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your answer"
            onChange={(e) => handleAnswer(questions[step].id, e.target.value)}
          />
        )}

        {questions[step].type === "checkbox" &&
          questions[step].options.map((option) => (
            <label key={option} className="block mt-4 cursor-pointer text-left">
              <input
                type="checkbox"
                value={option}
                className="mr-3"
                onChange={(e) =>
                  handleAnswer(questions[step].id, [
                    ...(answers[questions[step].id] || []),
                    e.target.value,
                  ])
                }
              />
              {option}
            </label>
          ))}

        {questions[step].type === "radio" &&
          questions[step].options.map((option) => (
            <label key={option} className="block mt-4 cursor-pointer text-left">
              <input
                type="radio"
                name={questions[step].id}
                value={option}
                className="mr-3"
                onChange={(e) => handleAnswer(questions[step].id, e.target.value)}
              />
              {option}
            </label>
          ))}

        {/* Next Button */}
        <button
          onClick={handleNext}
          className={`mt-8 w-full py-3 rounded-lg text-white font-semibold ${
            answers[questions[step].id]
              ? "bg-blue-500 hover:bg-blue-600"
              : "bg-gray-300 cursor-not-allowed"
          }`}
          disabled={!answers[questions[step].id]}
        >
          {step < questions.length - 1 ? "Next" : "Submit"}
        </button>
      </div>
    </div>
  );
}