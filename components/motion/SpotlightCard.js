"use client";

import { useRef } from "react";

/** A card with a soft light that follows the pointer. `glow` is any CSS colour. */
export default function SpotlightCard({ className = "", glow = "rgba(241,221,178,0.18)", children }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onPointerMove={move} className={`group relative overflow-hidden ${className}`}>
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(380px circle at var(--x, 50%) var(--y, 50%), ${glow}, transparent 70%)` }}
        aria-hidden
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
