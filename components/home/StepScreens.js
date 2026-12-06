// Phone screens for the three booking steps. Illustrations of the real flow, with
// example values and no invented people.

function ScreenShell({ title, step, children }) {
  return (
    <div className="flex h-full flex-col px-5 pb-6 pt-4 text-left">
      <div className="flex items-center justify-between text-[11px] text-[#5c6e6a]">
        <span className="font-semibold text-[#1e2d2a]">Reliefy</span>
        <span>Step {step} of 3</span>
      </div>
      <div className="mt-2 h-1 rounded-full bg-[#efe7d6]">
        <div className="h-1 rounded-full bg-[#1d382f]" style={{ width: `${(step / 3) * 100}%` }} />
      </div>
      <p className="mt-5 text-[17px] font-semibold leading-snug text-[#1e2d2a]">{title}</p>
      <div className="mt-4 flex flex-1 flex-col">{children}</div>
    </div>
  );
}

export function QuestionScreen() {
  const options = ["Stress or anxiety", "Low mood", "Relationships", "Work or studies", "Sleep", "Something else"];
  return (
    <ScreenShell step={1} title="What's been on your mind?">
      <p className="-mt-2 mb-3 text-xs text-[#5c6e6a]">No pressure. Say as much or as little as you like.</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <span
            key={o}
            className={`rounded-full px-3 py-2 text-xs font-medium ${i === 0 || i === 4 ? "bg-[#1d382f] text-white" : "bg-white text-[#1e2d2a] ring-1 ring-[#e4dccb]"}`}
          >
            {o}
          </span>
        ))}
      </div>
      <div className="mt-5 rounded-2xl bg-white p-3 text-xs leading-relaxed text-[#46574f] ring-1 ring-[#efe7d6]">
        Work has been a lot lately and I can&apos;t switch off at night…
      </div>
      <span className="mt-auto block rounded-full bg-[#1d382f] py-3 text-center text-sm font-semibold text-white">Continue</span>
    </ScreenShell>
  );
}

export function TherapistScreen() {
  const cards = [
    { tint: "#cfe0d3", tags: ["Anxiety", "Stress", "Sleep"], match: true },
    { tint: "#f1ddb2", tags: ["Relationships", "Low mood"] },
    { tint: "#e8c8b4", tags: ["Work", "Self-esteem"] },
  ];
  return (
    <ScreenShell step={2} title="Choose your therapist">
      <div className="space-y-3">
        {cards.map((c, i) => (
          <div key={i} className={`rounded-2xl bg-white p-3 ring-1 ${c.match ? "ring-2 ring-[#1d382f]/70" : "ring-[#efe7d6]"}`}>
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 shrink-0 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #fff8, transparent 60%), ${c.tint}` }} aria-hidden />
              <div className="flex-1 space-y-1.5" aria-hidden>
                <span className="block h-2 w-24 rounded-full bg-[#1e2d2a]/70" />
                <span className="block h-1.5 w-16 rounded-full bg-[#1e2d2a]/20" />
              </div>
              {c.match && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Selected</span>}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {c.tags.map((t) => (
                <span key={t} className="rounded-full bg-[#f6f1e7] px-2 py-0.5 text-[10px] font-medium text-[#46574f]">{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <span className="mt-auto block rounded-full bg-[#1d382f] py-3 text-center text-sm font-semibold text-white">View profile</span>
    </ScreenShell>
  );
}

export function BookScreen() {
  const days = [["Tue", "12"], ["Wed", "13"], ["Thu", "14"], ["Fri", "15"]];
  const times = ["10:00 AM", "1:30 PM", "6:00 PM", "7:00 PM", "8:00 PM"];
  return (
    <ScreenShell step={3} title="Pick your session time">
      <div className="grid grid-cols-4 gap-2">
        {days.map(([d, n], i) => (
          <span key={d} className={`flex flex-col items-center rounded-xl py-2 text-[11px] ${i === 2 ? "bg-[#1d382f] text-white" : "bg-white text-[#46574f] ring-1 ring-[#efe7d6]"}`}>
            {d}
            <span className="text-base font-semibold">{n}</span>
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {times.map((t) => (
          <span key={t} className={`rounded-xl py-2 text-center text-xs font-medium ${t === "7:00 PM" ? "bg-emerald-100 text-emerald-900 ring-2 ring-emerald-700/40" : "bg-white text-[#1e2d2a] ring-1 ring-[#efe7d6]"}`}>
            {t}
          </span>
        ))}
      </div>
      <div className="mt-auto rounded-2xl bg-[#1d382f] p-3.5 text-white shadow-lg">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#c9dcc4]">You&apos;re booked</p>
        <p className="mt-1 text-sm font-semibold">Thursday · 7:00 PM</p>
        <p className="text-[11px] text-white/70">Google Meet · 40 min · private link ready</p>
      </div>
    </ScreenShell>
  );
}
