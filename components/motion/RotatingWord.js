"use client";

import { useEffect, useState } from "react";

/**
 * Cycles through `words` in place with a soft fade. Screen readers get the first word only,
 * and with reduced motion it stays on the first word.
 */
export default function RotatingWord({ words, interval = 2600, className = "" }) {
  const [i, setI] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (words.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let swap;
    const id = setInterval(() => {
      setShow(false);
      swap = setTimeout(() => {
        setI((n) => (n + 1) % words.length);
        setShow(true);
      }, 350);
    }, interval);
    return () => {
      clearInterval(id);
      clearTimeout(swap);
    };
  }, [words.length, interval]);

  // Every word sits in the same grid cell, so the space is always the longest word's and
  // the line never jumps when the word changes.
  return (
    <span className="relative inline-grid">
      <span className="sr-only">{words[0]}</span>
      {words.map((w, n) => (
        <span
          key={w}
          aria-hidden
          className={`[grid-area:1/1] transition-all duration-300 ease-out ${
            n === i && show ? "translate-y-0 opacity-100 blur-0" : n === i ? "-translate-y-2 opacity-0 blur-[2px]" : "pointer-events-none opacity-0"
          } ${className}`}
        >
          {w}
        </span>
      ))}
    </span>
  );
}
