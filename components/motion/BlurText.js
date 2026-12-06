import { Fragment } from "react";

// Fades a line in word by word, each word coming out of a soft blur. CSS only, so it runs
// before any script loads; with reduced motion the words are simply there.
export default function BlurText({ text, start = 0, step = 70, className = "" }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className={`inline-block motion-safe:animate-blur-in ${className}`} style={{ animationDelay: `${start + i * step}ms` }}>
        {word}
      </span>{" "}
    </Fragment>
  ));
}
