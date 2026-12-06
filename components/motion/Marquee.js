/**
 * An endless, slow horizontal scroll of its children (two copies side by side). Pauses on
 * hover; with reduced motion it becomes a static, wrapped row. Edges fade out.
 */
export default function Marquee({ children, reverse = false, duration = 40, className = "" }) {
  const anim = reverse ? "motion-safe:animate-marquee-reverse" : "motion-safe:animate-marquee";
  return (
    <div
      className={`group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${className}`}
      style={{ "--marquee-duration": `${duration}s` }}
    >
      <div className={`flex w-max shrink-0 gap-3 pr-3 ${anim} group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center`}>
        {children}
        <div className="flex gap-3 motion-reduce:hidden" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
