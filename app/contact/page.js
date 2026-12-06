"use client";

import { useState } from "react";
import Link from "next/link";
import config from "@/config";

const CONTACT_EMAIL = config.resend.supportEmail;

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    const subject = encodeURIComponent(
      `Contact from ${config.appName} - ${form.name}`
    );
    const body = encodeURIComponent(
      `From: ${form.name} (${form.email})\n\n${form.message}`
    );

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <main className="max-w-xl mx-auto">
      <div className="p-5">
        <Link href="/" className="btn btn-ghost">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path
              fillRule="evenodd"
              d="M15 10a.75.75 0 01-.75.75H7.612l2.158 1.96a.75.75 0 11-1.04 1.08l-3.5-3.25a.75.75 0 010-1.08l3.5-3.25a.75.75 0 111.04 1.08L7.612 9.25h6.638A.75.75 0 0115 10z"
              clipRule="evenodd"
            />
          </svg>
          Back
        </Link>

        <h1 className="text-3xl font-extrabold pb-6">Contact Us</h1>

        <p className="leading-relaxed mb-6">
          We&apos;d love to hear from you. Fill out the form below and your
          email client will open with a pre-filled message.
        </p>

        {submitted ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center space-y-3">
            <p className="text-green-700 font-semibold text-lg">
              Your email client should have opened!
            </p>
            <p className="text-green-600 text-sm">
              If it didn&apos;t, you can email us directly at{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="underline font-medium"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setForm({ name: "", email: "", message: "" });
              }}
              className="text-sm text-blue-500 hover:underline mt-2"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-gray-700 font-medium mb-1"
              >
                Name
              </label>
              <input
                type="text"
                id="name"
                required
                placeholder="Your name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-gray-700 font-medium mb-1"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="block text-gray-700 font-medium mb-1"
              >
                Message
              </label>
              <textarea
                id="message"
                required
                rows={5}
                placeholder="How can we help you?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg text-white font-semibold bg-blue-500 hover:bg-blue-600 shadow-md transition-all"
            >
              Send Message
            </button>
          </form>
        )}

        <div className="mt-8 leading-relaxed space-y-4">
          <div>
            <h2 className="font-bold text-lg mb-1">Response Time</h2>
            <p className="text-gray-600">
              We typically respond within 24–48 hours. For urgent matters,
              please mention &quot;Urgent&quot; in your subject line.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-1">Important Note</h2>
            <p className="text-gray-600">
              {config.appName} does not provide emergency mental health
              services. If you are in crisis or immediate danger, call your local emergency number. In India, call
              Tele-MANAS <a href="tel:14416" className="font-semibold underline">14416</a> (free, 24×7) or{" "}
              <a href="tel:112" className="font-semibold underline">112</a>. Elsewhere, find a free helpline at{" "}
              <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline">findahelpline.com</a>.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
