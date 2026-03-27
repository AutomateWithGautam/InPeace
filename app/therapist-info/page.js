"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Head from "next/head";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

// List of countries (you can replace this with a dynamic fetch if needed)
const countries = ["India"];

export default function UserInfo() {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    country: "",
    phone: "",
    license: "",
    termsAgreed: false,
  });

  const [passwordStrength, setPasswordStrength] = useState("");

  const checkPasswordStrength = (password) => {
    const strongRegex = new RegExp(
      "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})"
    );
    if (strongRegex.test(password)) {
      setPasswordStrength("Strong");
    } else if (password.length >= 6) {
      setPasswordStrength("Medium");
    } else if (password.length > 0) {
      setPasswordStrength("Weak");
    } else {
      setPasswordStrength("");
    }
  };

  const [errors, setErrors] = useState({});

  const handleSubmit = async () => {
    setErrors({});

    let newErrors = {};

    // Email validation
    if (!userInfo.email) {
      newErrors.email = "Email is required";
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(userInfo.email)
    ) {
      newErrors.email = "Invalid email format";
    }

    // Password validation
    if (!userInfo.password) {
      newErrors.password = "Password is required";
    } else if (userInfo.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (userInfo.password !== userInfo.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    // Country validation
    if (!userInfo.country) {
      newErrors.country = "Country is required";
    }

    // Phone validation
    if (!userInfo.phone) {
      newErrors.phone = "Phone is required";
    } else if (!/^\+?\d+$/.test(userInfo.phone)) {
      newErrors.phone = "Invalid phone number";
    }

    // License validation
    if (!userInfo.license) {
      newErrors.license = "License is required";
    }

    if (!userInfo.termsAgreed) {
      newErrors.terms = "You must agree to the terms and conditions";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        // await fetch('/api/submit', { // Replace with your API endpoint
        //   method: 'POST',
        //   headers: {
        //     'Content-Type': 'application/json',
        //   },
        //   body: JSON.stringify(userInfo),
        // });

        router.push("/payment");
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-inter bg-gradient-to-br from-[#F9FAFB] to-[#E5E7EB]">
      <Header />

      <main className="flex-grow flex flex-col items-center justify-center px-6 py-12 md:px-8 lg:px-12">
        <Head>
          <title>Complete Your Details</title>
          <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/apercu" />
        </Head>

        <div className="text-center w-full mb-8">
          <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 leading-tight mb-4">
            Create your account
          </h1>
          <p className="text-gray-700 text-lg md:text-xl">
          We&apos;re excited you&apos;re interested in joining us. Create your therapist account to get started.
          </p>
        </div>

        <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
          {/* Floating Label Input Component */}
          <FloatingLabelInput
            id="email"
            label="Email address"
            type="email"
            value={userInfo.email}
            onChange={(e) =>
              setUserInfo({ ...userInfo, email: e.target.value })
            }
            error={errors.email}
          />
          <FloatingLabelInput
            id="password"
            label="Create password"
            type="password"
            value={userInfo.password}
            onChange={(e) => {
              setUserInfo({ ...userInfo, password: e.target.value });
              checkPasswordStrength(e.target.value);
            }}
            error={errors.password}
            strength={passwordStrength}
          />
          <FloatingLabelInput
            id="confirmPassword"
            label="Repeat password"
            type="password"
            value={userInfo.confirmPassword}
            onChange={(e) =>
              setUserInfo({ ...userInfo, confirmPassword: e.target.value })
            }
            error={errors.confirmPassword}
          />

          {/* Country Select with Floating Label */}
          <div className="mb-6 relative">
            <select
              id="country"
              value={userInfo.country}
              onChange={(e) =>
                setUserInfo({ ...userInfo, country: e.target.value })
              }
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none pr-10 bg-white ${
                errors.country ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="" disabled hidden>
                
              </option>
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
            <label
              htmlFor="country"
              className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 transition-all ${
                userInfo.country ? "text-xs top-2" : ""
              } ${errors.country ? "text-red-500" : ""}`}
            >
              Country where you reside
            </label>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-500"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            {errors.country && (
              <p className="text-red-500 text-xs mt-1">{errors.country}</p>
            )}
          </div>

          <FloatingLabelInput
            id="phone"
            label="Mobile phone"
            type="tel"
            value={userInfo.phone}
            onChange={(e) =>
              setUserInfo({ ...userInfo, phone: e.target.value })
            }
            error={errors.phone}
          />
          <FloatingLabelInput
            id="license"
            label="License number"
            type="text"
            value={userInfo.license}
            onChange={(e) =>
              setUserInfo({ ...userInfo, license: e.target.value })
            }
            error={errors.license}
          />

          {/* Terms and Conditions */}
          <div className="mb-6 flex items-center">
            <input
              type="checkbox"
              id="terms"
              checked={userInfo.termsAgreed}
              onChange={(e) =>
                setUserInfo({ ...userInfo, termsAgreed: e.target.checked })
              }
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
            {errors.terms && (
              <p className="text-red-500 text-sm mt-1">{errors.terms}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className="w-full py-3 rounded-lg text-white font-semibold bg-blue-500 hover:bg-blue-600 shadow-md transition-all"
          >
            Next
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}

// Floating Label Input Component
const FloatingLabelInput = ({
  id,
  label,
  type,
  value,
  onChange,
  error,
  strength,
}) => {
  return (
    <div className="mb-6 relative">
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
          error ? "border-red-500" : "border-gray-300"
        }`}
        placeholder=" "
      />
      <label
        htmlFor={id}
        className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 transition-all ${
          value ? "text-xs top-2" : ""
        } ${error ? "text-red-500" : ""}`}
      >
        {label}
      </label>
      {strength && type === "password" && (
        <div className="absolute right-3 top-2 text-xs text-gray-500">
          {strength}
        </div>
      )}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};
