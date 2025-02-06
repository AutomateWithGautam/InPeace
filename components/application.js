"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Head from "next/head";
import Footer from "@/components/Footer";
import Header from "@/components/Header"; // Adjust the path if necessary

export default function TherapistSignup() {
  const router = useRouter();
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({}); // For validation errors

  const questions = [
    { id: "firstName", question: "First Name", type: "text", required: true },
    { id: "lastName", question: "Last Name", type: "text", required: true },
    { id: "email", question: "Email Address", type: "email", required: true },
    { id: "phone", question: "Phone Number", type: "tel", required: true },
    { id: "country", question: "Country", type: "text", required: true },
    { id: "license", question: "License Number", type: "text", required: true },
    {
      id: "yearsOfExperience",
      question: "Years of Experience",
      type: "number",
      required: true,
    },
    {
      id: "therapyTypes",
      question: "Types of Therapy You Offer",
      type: "checkbox",
      options: [
        "Cognitive Behavioral Therapy",
        "Psychodynamic Therapy",
        "Humanistic Therapy",
        "Integrative Therapy",
        "Other",
      ],
      required: true,
    },
    {
      id: "specialties",
      question: "Specialties",
      type: "checkbox",
      options: [
        "Anxiety",
        "Depression",
        "Relationship Issues",
        "Trauma",
        "LGBTQ+",
        "Substance Abuse",
        "Eating Disorders",
        "Other",
      ],
      required: true,
    },
    {
      id: "clientFocus",
      question: "Client Focus",
      type: "checkbox",
      options: [
        "Adults",
        "Adolescents",
        "Children",
        "Elderly",
        "Couples",
        "Families",
      ],
      required: true,
    },
    {
      id: "language",
      question: "Languages Spoken",
      type: "text",
      required: true,
    },
    {
      id: "availability",
      question: "Availability",
      type: "checkbox",
      options: ["Weekdays", "Weekends", "Mornings", "Afternoons", "Evenings"],
      required: true,
    },
    { id: "calendly", question: "Calendly Link", type: "text", required: true },
    {
      id: "bio",
      question: "Professional Bio",
      type: "textarea",
      required: true,
    },
    {
      id: "photo",
      question: "Upload a Professional Photo",
      type: "file",
      required: true,
    },
  ];

  const handleAnswer = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: "" })); // Clear error when user starts typing
  };

  const validateField = (id, value) => {
    if (questions[step].required && !value) {
      return "This field is required.";
    }

    switch (id) {
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value))
          return "Please enter a valid email address.";
        break;
      case "phone":
        const phoneRegex = /^\d{10}$/; // Basic phone validation (10 digits)
        if (!phoneRegex.test(value))
          return "Please enter a valid phone number.";
        break;
      case "yearsOfExperience":
        if (isNaN(value) || value < 0)
          return "Please enter a valid number of years.";
        break;
      default:
        break;
    }

    return "";
  };

  const handleNext = () => {
    const currentQuestion = questions[step];
    const value = answers[currentQuestion.id];
    const error = validateField(currentQuestion.id, value);

    if (error) {
      setErrors((prev) => ({ ...prev, [currentQuestion.id]: error }));
      return;
    }

    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      sessionStorage.setItem("therapistSignupAnswers", JSON.stringify(answers));
      router.push("/therapist-info");
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-inter">
      {/* Main container */}
      <Header /> {/* Add the Header component here */}
      <div className="min-h-screen bg-[#f5f5f5] flex flex-col items-center justify-center px-4 py-8 font-inter">
        {" "}
        {/* Added font-inter */}
        <Head>
          <title>Therapist Signup</title>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossOrigin="true"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
            rel="stylesheet"
          />
        </Head>
        <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md">
          {" "}
          {/* Main form container */}
          <div className="text-center mb-8">
            {" "}
            {/* Centered header */}
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Join Our Network
            </h1>
            <p className="text-gray-600">
              Connect with clients and grow your practice.
            </p>
          </div>
          <div className="mb-6">
            {" "}
            {/* Progress bar container */}
            <div className="bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all"
                style={{ width: `${((step + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
            <p className="text-gray-500 text-sm mt-2">{`${step + 1} of ${
              questions.length
            } steps`}</p>
          </div>
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            {questions[step].question}
          </h2>
          {/* Input Fields */}
          {/* Input Fields */}
          {questions[step].type === "text" && (
            <div className="mb-4">
              <input
                type="text"
                className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors[questions[step].id] ? "border-red-500" : ""
                }`}
                placeholder="Enter your answer"
                value={answers[questions[step].id] || ""}
                onChange={(e) => {
                  if (
                    questions[step].id === "firstName" ||
                    questions[step].id === "lastName"
                  ) {
                    const regex = /[^A-Za-z\s]/g;
                    e.target.value = e.target.value.replace(regex, "");
                  }
                  handleAnswer(questions[step].id, e.target.value);
                }}
              />
              {errors[questions[step].id] && (
                <p className="text-red-500 text-sm mt-1">
                  {errors[questions[step].id]}
                </p>
              )}
            </div>
          )}
          {questions[step].type === "email" && (
            <div className="mb-4">
              <input
                type="email"
                className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors[questions[step].id] ? "border-red-500" : ""
                }`}
                placeholder="Enter your email"
                value={answers[questions[step].id] || ""}
                onChange={(e) =>
                  handleAnswer(questions[step].id, e.target.value)
                }
              />
              {errors[questions[step].id] && (
                <p className="text-red-500 text-sm mt-1">
                  {errors[questions[step].id]}
                </p>
              )}
            </div>
          )}
          {questions[step].type === "tel" && (
            <div className="mb-4">
              <input
                type="tel"
                className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors[questions[step].id] ? "border-red-500" : ""
                }`}
                placeholder="Enter your phone number"
                value={answers[questions[step].id] || ""}
                onChange={(e) => {
                  const regex = /[^0-9]/g;
                  e.target.value = e.target.value.replace(regex, "");
                  handleAnswer(questions[step].id, e.target.value);
                }}
              />
              {errors[questions[step].id] && (
                <p className="text-red-500 text-sm mt-1">
                  {errors[questions[step].id]}
                </p>
              )}
            </div>
          )}
          {questions[step].type === "number" && (
            <div className="mb-4">
              <input
                type="text" // Use "text" for number input and apply masking
                className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors[questions[step].id] ? "border-red-500" : ""
                }`}
                placeholder="Enter your answer"
                value={answers[questions[step].id] || ""}
                onChange={(e) => {
                  const inputValue = e.target.value;
                  const numericValue =
                    inputValue === "" ? "" : inputValue.replace(/[^0-9]/g, "");
                  const limitedValue =
                    numericValue === ""
                      ? ""
                      : Math.min(100, Math.max(0, parseInt(numericValue, 10)));
                  handleAnswer(questions[step].id, limitedValue);
                }}
              />
              {errors[questions[step].id] && (
                <p className="text-red-500 text-sm mt-1">
                  {errors[questions[step].id]}
                </p>
              )}
            </div>
          )}
          {questions[step].type === "checkbox" && (
            <div className="mb-6">
              {questions[step].options.map((option) => (
                <label
                  key={option}
                  className="block mt-2 cursor-pointer text-left"
                >
                  <input
                    type="checkbox"
                    value={option}
                    className="mr-3 accent-blue-500"
                    checked={
                      answers[questions[step].id]?.includes(option) || false
                    }
                    onChange={(e) => {
                      const currentAnswers = answers[questions[step].id] || [];
                      const isChecked = e.target.checked;
                      const updatedAnswers = isChecked
                        ? [...currentAnswers, option]
                        : currentAnswers.filter((ans) => ans !== option);
                      handleAnswer(questions[step].id, updatedAnswers);
                    }}
                  />
                  {option}
                </label>
              ))}
              {errors[questions[step].id] && (
                <p className="text-red-500 text-sm mt-1">
                  {errors[questions[step].id]}
                </p>
              )}
            </div>
          )}
          {questions[step].type === "textarea" && (
            <div className="mb-4">
              <textarea
                className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors[questions[step].id] ? "border-red-500" : ""
                }`}
                placeholder="Enter your answer"
                value={answers[questions[step].id] || ""}
                onChange={(e) =>
                  handleAnswer(questions[step].id, e.target.value)
                }
                rows={4} // You can adjust the number of rows
              />
              {errors[questions[step].id] && (
                <p className="text-red-500 text-sm mt-1">
                  {errors[questions[step].id]}
                </p>
              )}
            </div>
          )}
          {questions[step].type === "file" && (
            <div className="mb-4">
              <input
                type="file"
                className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors[questions[step].id] ? "border-red-500" : ""
                }`}
                onChange={(e) =>
                  handleAnswer(questions[step].id, e.target.files[0])
                } // Handle file input
              />
              {errors[questions[step].id] && (
                <p className="text-red-500 text-sm mt-1">
                  {errors[questions[step].id]}
                </p>
              )}
            </div>
          )}
          {/*... (rest of input types) */}
          <div className="flex gap-4 mt-8">
            {" "}
            {/* Added margin top for spacing */}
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
                step > 0 ? "1/2" : "full"
              } py-3 rounded-lg text-white font-semibold transition-all
              ${
                answers[questions[step].id] &&
                (questions[step].type !== "checkbox" ||
                  answers[questions[step].id]?.length > 0)
                  ? "bg-blue-500 hover:bg-blue-600 shadow-md"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
              disabled={
                !answers[questions[step].id] ||
                (questions[step].type === "checkbox" &&
                  answers[questions[step].id]?.length === 0)
              }
            >
              {step < questions.length - 1 ? "Next" : "Submit"}
            </button>
          </div>
        </div>
        {/* Requirements Section - Outside the main form container */}
        <div className="w-full max-w-md mt-8 bg-white shadow-lg rounded-lg p-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            Requirements
          </h2>
          <ul className="list-disc pl-6 text-gray-600 mb-6">
            <li>
              Bachelor's degree or higher in Psychology, Counseling, or a
              related field.
            </li>
            <li>
              Valid certification from RCI (Rehabilitation Council of India) or
              equivalent accreditation.
            </li>
            <li>
              Minimum 2+ years of experience in mental health counseling or
              coaching.
            </li>
            <li>
              Experience in online counseling or telehealth services is
              preferred.
            </li>
            <li>Proficiency in English and at least one regional language.</li>
            <li>
              Access to a desktop or laptop with a stable internet connection.
            </li>
          </ul>
          <p className="text-gray-600">
            <strong>Note:</strong> Interns and candidates without formal
            certification may not be eligible for this role.
          </p>
        </div>
      </div>
      <Footer className="bg-base-200 border-t border-base-content/10 w-full" />
    </div>
  );
}
