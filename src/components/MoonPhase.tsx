import { useEffect, useRef, useState } from "react";
import { moonPhase } from "../lib/moon";

const datum = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const inTagen = (date: Date, now: Date) => {
  const tage = Math.round((date.getTime() - now.getTime()) / 86_400_000);
  return tage <= 0 ? "today" : tage === 1 ? "tomorrow" : `in ${tage} days`;
};

// Taskbar moon: shows the real current moon phase, click for details.
export default function MoonPhase({ now }: { now: Date }) {
  const [offen, setOffen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const moon = moonPhase(now);

  useEffect(() => {
    if (!offen) return;
    const schliessen = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOffen(false);
    };
    const taste = (event: KeyboardEvent) => event.key === "Escape" && setOffen(false);
    document.addEventListener("pointerdown", schliessen, true);
    document.addEventListener("keydown", taste);
    return () => {
      document.removeEventListener("pointerdown", schliessen, true);
      document.removeEventListener("keydown", taste);
    };
  }, [offen]);

  return (
    <div className="relative" ref={ref}>
      <button
        className="grid h-9 w-9 place-items-center rounded-lg text-xl transition hover:bg-white/10"
        onClick={() => setOffen((aktuell) => !aktuell)}
        title={`${moon.name} · ${moon.illumination}% illuminated`}
        aria-label={`Moon phase: ${moon.name}`}
        aria-expanded={offen}
      >
        {moon.emoji}
      </button>

      {offen && (
        <div className="window-open absolute bottom-[calc(100%+18px)] right-0 w-64 rounded-xl border border-white/10 bg-[#1a1720]/95 p-4 text-sm text-[#dbdee1] shadow-[0_20px_60px_rgba(0,0,0,.55)] backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span className="text-5xl drop-shadow-[0_0_16px_rgba(230,220,255,.35)]">{moon.emoji}</span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#949ba4]">Tonight&apos;s moon</p>
              <p className="text-base font-bold text-white">{moon.name}</p>
              <p className="text-xs text-[#b5bac1]">{moon.illumination}% illuminated · day {Math.floor(moon.ageDays) + 1} of 29</p>
            </div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-[#7953a0] to-[#ead5ff]" style={{ width: `${moon.cycle * 100}%` }} />
          </div>
          <dl className="mt-3 space-y-1 text-xs">
            <div className="flex justify-between"><dt>🌕 Next full moon</dt><dd className="text-white">{datum(moon.nextFullMoon)} · {inTagen(moon.nextFullMoon, now)}</dd></div>
            <div className="flex justify-between"><dt>🌑 Next new moon</dt><dd className="text-white">{datum(moon.nextNewMoon)} · {inTagen(moon.nextNewMoon, now)}</dd></div>
          </dl>
        </div>
      )}
    </div>
  );
}
