"use client";
import { useState, useEffect, useRef } from "react";

const Arrow = ({ extraStyle }) => (
  <svg
    className={`shrink-0 w-12 fill-neutral-content opacity-70 ${extraStyle}`}
    viewBox="0 0 138 138"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* SVG path data */}
  </svg>
);

const Step = ({ emoji, text }) => (
  <div className="w-full md:w-48 flex flex-col gap-2 items-center justify-center">
    <span className="text-4xl">{emoji}</span>
    <h3 className="font-bold text-white">{text}</h3>
  </div>
);

const Problem = () => {
  const videoRef = useRef(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoUrl, setVideoUrl] = useState(
    "https://res.cloudinary.com/du1ggdwmp/video/upload/v1738601671/aln6rokg3jfualyhe3jb.mp4"
  );

  useEffect(() => {
    setVideoUrl(
      `https://res.cloudinary.com/du1ggdwmp/video/upload/v1738601671/aln6rokg3jfualyhe3jb.mp4?${Math.random()}`
    );

    const video = videoRef.current;
    if (!video) return;

    const handleLoadedData = () => {
      setVideoLoaded(true);
      video.play();
    };

    const handleError = () => {
      console.error("Video failed to load.");
    };

    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("error", handleError);

    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("error", handleError);
    };
  }, []);

  return (
    <section className="relative overflow-hidden">
      {/* Video Background */}
      <div className="absolute inset-0 w-full h-full">
        <video
          ref={videoRef}
          src={videoUrl} // Updated dynamically on the client side
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className={`w-full h-full object-cover blur-sm transition-opacity duration-500 ${
            videoLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/30 z-0"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-8 py-16 md:py-32 text-center">
        <h2 className="max-w-3xl mx-auto font-extrabold text-4xl md:text-5xl tracking-tight mb-6 md:mb-8 text-white relative z-10">
          80% of people struggle with mental health challenges but never take
          the first step.
        </h2>
        <p className="max-w-xl mx-auto text-lg opacity-90 leading-relaxed mb-12 md:mb-20 text-gray-200 relative z-10">
          Anxiety, stress, Relationship issues... it’s overwhelming, but
          there’s hope.
        </p>

        <div className="flex flex-col md:flex-row justify-center items-center md:items-start gap-6 relative z-10">
          <Step emoji="🧑‍💻" text="Overwhelmed with relationship stress?" />
          <Arrow extraStyle="max-md:-scale-x-100 md:-rotate-90" />
          <Step emoji="😮‍💨" text="Struggling to find time for self-care?" />
          <Arrow extraStyle="max-md:-scale-x-100 md:-rotate-90" />
          <Step emoji="😔" text="Feeling stuck and alone?" />
        </div>
      </div>
    </section>
  );
};

export default Problem;
