// Moon phase from the average synodic month, measured from a known new moon.
// Accurate to within about a day, which is plenty for an emoji in the taskbar.
const SYNODIC_DAYS = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const DAY_MS = 86_400_000;

const phases = [
  { emoji: "🌑", name: "New Moon" },
  { emoji: "🌒", name: "Waxing Crescent" },
  { emoji: "🌓", name: "First Quarter" },
  { emoji: "🌔", name: "Waxing Gibbous" },
  { emoji: "🌕", name: "Full Moon" },
  { emoji: "🌖", name: "Waning Gibbous" },
  { emoji: "🌗", name: "Last Quarter" },
  { emoji: "🌘", name: "Waning Crescent" },
];

export type MoonInfo = {
  emoji: string;
  name: string;
  // 0 = new moon, 0.5 = full moon, back to 1 = new moon.
  cycle: number;
  ageDays: number;
  illumination: number;
  nextFullMoon: Date;
  nextNewMoon: Date;
};

export function moonPhase(date: Date): MoonInfo {
  const ageDays = (((date.getTime() - KNOWN_NEW_MOON) / DAY_MS) % SYNODIC_DAYS + SYNODIC_DAYS) % SYNODIC_DAYS;
  const cycle = ageDays / SYNODIC_DAYS;
  const phase = phases[Math.round(cycle * 8) % 8];
  const daysToFull = ((0.5 - cycle + 1) % 1) * SYNODIC_DAYS;
  const daysToNew = (1 - cycle) * SYNODIC_DAYS;
  return {
    ...phase,
    cycle,
    ageDays,
    illumination: Math.round(((1 - Math.cos(2 * Math.PI * cycle)) / 2) * 100),
    nextFullMoon: new Date(date.getTime() + daysToFull * DAY_MS),
    nextNewMoon: new Date(date.getTime() + daysToNew * DAY_MS),
  };
}
