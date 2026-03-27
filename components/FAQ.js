"use client";

import { useRef, useState } from "react";

const faqList = [
  {
    question: "What is Reliefy?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Reliefy is dedicated to making mental health support accessible and affordable for everyone. Our 100% online platform connects individuals with professional therapists, ensuring help is always within reach. Whether you need guidance through life’s challenges or just someone to talk to, Reliefy bridges the gap between those seeking support and those ready to provide it.
      </div>
    ),
  },
  {
    question: "What does community chat support mean?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Community chat support gives you access to a safe, moderated space where you can talk openly about mental health with others who may be going through similar experiences. Conversations are peer-led, and coaches are present to guide discussions, share general advice, and ensure the space remains supportive and respectful.
        <br /><br />
        This chat is meant for support and connection. It is not a replacement for professional therapy or crisis care.
      </div>
    ),
  },  
  {
    question: "Who will be helping me ?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        After you sign up, we will match you to an available therapist who fits your objectives, preferences, and the type of issues you are dealing with.
      </div>
    ),
  },
  {
    question: "Can I get a refund?",
    answer: <p>Yes! You can request a refund within 7 days of your purchase. Reach out by email.</p>,
  },
  {
    question: "I signed up. How long until I'm matched with a therapist?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        The matching process can take a few hours or a few days, depending on therapist availability.
      </div>
    ),
  },
  {
    question: "How will I communicate with my therapist?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>You can get therapy in four ways:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>
            <strong>Exchanging messages:</strong> Chat privately with your therapist through text.
          </li>
          <li>
            <strong>Chatting live:</strong> Have real-time conversations via chat.
          </li>
          <li>
            <strong>Speaking over the phone:</strong> Connect with your therapist through voice calls.
          </li>
          <li>
            <strong>Video conferencing:</strong> Have face-to-face therapy sessions over video.
          </li>
        </ul>
        <p>You can use different ways at different times as you wish, based on your needs, availability, and convenience.</p>
      </div>
    ),
  },
];

const Item = ({ item }) => {
  const accordion = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li>
      <button
        className="relative flex gap-2 items-center w-full py-5 text-base font-semibold text-left border-t md:text-lg border-base-content/10"
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(!isOpen);
        }}
        aria-expanded={isOpen}
      >
        <span className={`flex-1 text-base-content ${isOpen ? "text-primary" : ""}`}>{item?.question}</span>
        <svg
          className={`flex-shrink-0 w-4 h-4 ml-auto fill-current`}
          viewBox="0 0 16 16"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            y="7"
            width="16"
            height="2"
            rx="1"
            className={`transform origin-center transition duration-200 ease-out ${isOpen && "rotate-180"}`}
          />
          <rect
            y="7"
            width="16"
            height="2"
            rx="1"
            className={`transform origin-center rotate-90 transition duration-200 ease-out ${isOpen && "rotate-180 hidden"}`}
          />
        </svg>
      </button>

      <div
        ref={accordion}
        className={`transition-all duration-300 ease-in-out opacity-80 overflow-hidden`}
        style={isOpen ? { maxHeight: accordion?.current?.scrollHeight, opacity: 1 } : { maxHeight: 0, opacity: 0 }}
      >
        <div className="pb-5 leading-relaxed">{item?.answer}</div>
      </div>
    </li>
  );
};

const FAQ = () => {
  return (
    <section className="bg-base-200" id="faq">
      <div className="py-24 px-8 max-w-7xl mx-auto flex flex-col md:flex-row gap-12">
        <div className="flex flex-col text-left basis-1/2">
          <p className="inline-block font-semibold text-primary mb-4">FAQ</p>
          <p className="sm:text-4xl text-3xl font-extrabold text-base-content">Frequently Asked Questions</p>
        </div>

        <ul className="basis-1/2">
          {faqList.map((item, i) => (
            <Item key={i} item={item} />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default FAQ;