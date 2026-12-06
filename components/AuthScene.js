// Calm dawn landscape in Reliefy's greens, drawn in SVG (our own artwork, no image files or
// third-party hosts). Fills its parent; the parent must be positioned.
export default function AuthScene({ className = "" }) {
  return (
    <svg
      className={`absolute inset-0 h-full w-full ${className}`}
      viewBox="0 0 800 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="as-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d382f" />
          <stop offset="0.45" stopColor="#4c7a62" />
          <stop offset="0.72" stopColor="#c9c79a" />
          <stop offset="0.82" stopColor="#f1ddb2" />
        </linearGradient>
        <radialGradient id="as-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fbe9c2" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#f6dca8" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f6dca8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="as-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4e6c6" stopOpacity="0" />
          <stop offset="1" stopColor="#f4e6c6" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      <rect width="800" height="1000" fill="url(#as-sky)" />

      {/* Sun and its glow */}
      <circle cx="540" cy="600" r="260" fill="url(#as-glow)" />
      <circle cx="540" cy="600" r="78" fill="#fbecc8" />

      {/* Birds */}
      <g fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round">
        <path d="M180 300 q12 -10 24 0 q12 -10 24 0" />
        <path d="M240 260 q9 -8 18 0 q9 -8 18 0" />
        <path d="M600 360 q8 -7 16 0 q8 -7 16 0" />
      </g>

      {/* Far hills */}
      <path d="M0 640 C120 590 230 600 340 630 C450 660 560 610 680 600 C740 596 780 604 800 612 L800 1000 L0 1000 Z" fill="#9db89a" fillOpacity="0.75" />
      <rect y="560" width="800" height="140" fill="url(#as-mist)" />
      {/* Middle hills */}
      <path d="M0 720 C140 660 260 690 380 720 C500 750 620 690 800 700 L800 1000 L0 1000 Z" fill="#5f8c70" />
      {/* Near hills */}
      <path d="M0 800 C160 750 300 790 430 810 C560 830 680 780 800 790 L800 1000 L0 1000 Z" fill="#33604c" />
      {/* Foreground */}
      <path d="M0 890 C180 850 360 880 520 900 C640 915 720 890 800 880 L800 1000 L0 1000 Z" fill="#1b352c" />

      {/* A path winding towards the sun */}
      <path d="M470 1000 C480 940 520 900 560 870 C590 848 600 830 585 812" fill="none" stroke="#f1ddb2" strokeOpacity="0.28" strokeWidth="10" strokeLinecap="round" />

      {/* Leafy sprigs in the foreground */}
      <g fill="#9cb88a">
        <path d="M70 1000 C80 930 95 880 120 840" fill="none" stroke="#9cb88a" strokeWidth="3" />
        <ellipse cx="96" cy="905" rx="22" ry="8" transform="rotate(-40 96 905)" />
        <ellipse cx="122" cy="880" rx="20" ry="7" transform="rotate(-20 122 880)" fillOpacity="0.85" />
        <ellipse cx="88" cy="950" rx="24" ry="8" transform="rotate(-60 88 950)" fillOpacity="0.9" />
        <ellipse cx="118" cy="845" rx="16" ry="6" transform="rotate(-70 118 845)" />
      </g>
      <g fill="#7fa585">
        <path d="M740 1000 C735 950 720 910 700 880" fill="none" stroke="#7fa585" strokeWidth="3" />
        <ellipse cx="716" cy="930" rx="20" ry="7" transform="rotate(40 716 930)" />
        <ellipse cx="706" cy="895" rx="17" ry="6" transform="rotate(60 706 895)" fillOpacity="0.85" />
        <ellipse cx="736" cy="965" rx="22" ry="8" transform="rotate(25 736 965)" />
      </g>
    </svg>
  );
}
