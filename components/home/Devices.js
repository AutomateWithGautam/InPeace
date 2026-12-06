// Device frames for showing the product. Pure CSS, no images.

export function Phone({ children, className = "" }) {
  return (
    <div className={`relative rounded-[2.9rem] bg-[#121c19] p-[9px] shadow-[0_50px_100px_-30px_rgba(16,33,27,0.6),inset_0_0_0_1.5px_rgba(255,255,255,0.08)] ${className}`}>
      <div className="relative h-full overflow-hidden rounded-[2.35rem] bg-[#fbf8f2]">
        <div className="absolute left-1/2 top-2.5 z-20 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-[#121c19]" aria-hidden />
        <div className="flex h-7 items-end justify-between px-6 pb-0.5 text-[10px] font-semibold text-[#1e2d2a]" aria-hidden>
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-[2px] border border-[#1e2d2a]/70" />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function BrowserFrame({ url = "reliefy.life/dashboard", children, className = "" }) {
  return (
    <div className={`overflow-hidden rounded-[1.6rem] bg-white shadow-[0_60px_120px_-40px_rgba(16,33,27,0.55)] ring-1 ring-black/5 ${className}`}>
      <div className="flex items-center gap-3 border-b border-[#efe7d6] bg-[#f6f1e7] px-4 py-3" aria-hidden>
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e8b89a]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#f1ddb2]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#9cb88a]" />
        </div>
        <div className="mx-auto flex max-w-xs flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/80 px-3 py-1 text-[11px] text-[#5c6e6a] ring-1 ring-black/5">
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
          {url}
        </div>
        <span className="w-10" />
      </div>
      {children}
    </div>
  );
}
