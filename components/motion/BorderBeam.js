/**
 * Wraps a card in a thin border with a slowly travelling light. The card itself must have
 * its own background. `rounded` must match the card's corner radius.
 */
export default function BorderBeam({ children, rounded = "rounded-[1.75rem]", className = "", colors = "#9cb88a, #f1ddb2" }) {
  return (
    <div className={`relative overflow-hidden p-[1.5px] ${rounded} ${className}`}>
      <div
        className="absolute left-1/2 top-1/2 aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2 motion-safe:animate-spin-slow"
        style={{ background: `conic-gradient(from 0deg, transparent 0deg, transparent 250deg, ${colors}, transparent 360deg)` }}
        aria-hidden
      />
      <div className={`relative h-full ${rounded}`}>{children}</div>
    </div>
  );
}
