"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fades its children up as they scroll into view. Rendered visible on the server and only
 * hidden (after mount) when it starts below the fold, so content is never stuck invisible if
 * scripts are slow or off, and nothing above the fold flickers. Respects reduced motion.
 */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  const [state, setState] = useState("shown"); // shown | waiting | revealed

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return; // already on screen

    setState("waiting");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("revealed");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hidden = state === "waiting";
  return (
    <Tag
      ref={ref}
      className={`${className} transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        hidden ? "translate-y-6 opacity-0" : "translate-y-0 opacity-100"
      }`}
      style={{ transitionDelay: state === "revealed" ? `${delay}ms` : "0ms" }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
