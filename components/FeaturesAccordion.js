"use client";
import Image from "next/image";
import { motion } from "framer-motion";

const howItWorksSteps = [
  {
    title: "Get Matched with a Therapist",
    description: "Answer a few simple questions, and we'll match you with a licensed therapist who fits your needs and preferences.",
  },
  {
    title: "Communicate Your Way",
    description: "Talk to your therapist however you feel comfortable — text, chat, phone, or video. It's all up to you.",
  },
  {
    title: "Therapy on Your Schedule",
    description: "Message your therapist anytime, from anywhere.  Schedule live video sessions when it's convenient for you.",
  },
];

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.3,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const FeaturesAccordion = () => {
  return (
    <section className="py-32 md:py-40 bg-[#f5f5f5] overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-8">
        <h2 className="font-extrabold text-4xl lg:text-5xl tracking-tight mb-16 md:mb-24 text-center text-gray-800 relative z-20">
          How It Works
        </h2>

        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-20 relative z-20" // Adjusted grid columns and gap
        >
          {howItWorksSteps.map((step, index) => (
            <motion.div
              key={index}
              variants={item}
              className="text-center md:text-left p-12 rounded-3xl bg-white/80 backdrop-blur-lg shadow-xl hover:scale-105 transition duration-300 group relative hover:bg-sky-50"
            >
              <div className="mb-8 w-full flex items-center justify-center text-gray-800 font-bold"> {/* Removed circle, added underline */}
                <span className="text-4xl mr-4">{index + 1}.</span> {/* Larger number */}
                <div className="h-[2px] w-16 bg-sky-500"></div> {/* Underline */}
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-4 transition duration-300 group-hover:text-indigo-600">
                {step.title}
              </h3>
              <p className="text-base text-gray-600 leading-relaxed transition duration-300 group-hover:text-gray-800">
                {step.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* GIF and Image Placement - Improved visibility and positioning */}
        <div className="absolute top-20 left-1/4 -translate-x-1/2 w-72 rotate-12 overflow-hidden"> {/* Centered horizontally */}
          <Image
            src="https://cdn.myportfolio.com/d6dfc00a-94d4-4423-8216-3fd93296b209/c96227a4-e406-4848-8ea7-9a864edba18a_rw_1200.gif?h=135338f042f602fe3196ddb0ea450fae"
            alt="GIF 1"
            width={288}
            height={288}
            className="rounded-full object-cover"
            priority
            quality={90}
          />
        </div>

        <div className="absolute top-20 right-1/4 translate-x-1/2 w-72 -rotate-12 overflow-hidden"> {/* Centered horizontally */}
          <Image
            src="https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExM21kZjA1MzFna3Q3cmliNWFrY2g4aHdkdTBhdTlya3hzeHVtMThydyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/VekAzfpZIcLLEpGyKR/giphy.gif"
            alt="GIF 2"
            width={288} // Adjusted width to match GIF 1
            height={288} // Adjusted height to match GIF 1
            className="rounded-full object-cover"
            priority
            quality={90}
          />
        </div>
      </div>
    </section>
  );
};

export default FeaturesAccordion;