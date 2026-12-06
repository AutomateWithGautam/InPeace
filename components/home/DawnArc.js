// The "dawn" behind the hero: a large arc of warm light rising over the horizon, with a
// soft sun glow at its crest. Static SVG plus one gentle rise on load.
export default function DawnArc({ className = "" }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute ${className}`}>
      {/* The rise lives on an inner element so it can't override the outer positioning. */}
      <svg viewBox="0 0 1000 1000" className="h-full w-full overflow-visible motion-safe:animate-rise">
        <defs>
          <linearGradient id="dawn-stroke" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9b872" stopOpacity="1" />
            <stop offset="0.45" stopColor="#f1ddb2" stopOpacity="0.7" />
            <stop offset="0.75" stopColor="#f1ddb2" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="dawn-sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffe3b0" stopOpacity="0.95" />
            <stop offset="0.4" stopColor="#f3c98a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#f3c98a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="dawn-wash" cx="0.5" cy="0.15" r="0.65">
            <stop offset="0" stopColor="#f6d9a6" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f6d9a6" stopOpacity="0" />
          </radialGradient>
          <filter id="dawn-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <rect x="-200" y="-200" width="1400" height="1400" fill="url(#dawn-wash)" />
        {/* Glow under the line, then the crisp line on top. */}
        <circle cx="500" cy="560" r="440" fill="none" stroke="url(#dawn-stroke)" strokeWidth="26" filter="url(#dawn-blur)" opacity="0.55" />
        <circle cx="500" cy="560" r="440" fill="none" stroke="url(#dawn-stroke)" strokeWidth="2" />
        <circle cx="500" cy="560" r="400" fill="none" stroke="url(#dawn-stroke)" strokeWidth="1" strokeDasharray="2 10" opacity="0.6" />
        <circle cx="500" cy="120" r="170" fill="url(#dawn-sun)" />
      </svg>
    </div>
  );
}
