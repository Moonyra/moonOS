import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Minus, Power, X } from "lucide-react";
import { apps, isGuestbookEntry, themes, wallpapers } from "./data/desktop";
import type { AppId, GuestbookEntry, ThemeName } from "./data/desktop";
import DesktopMenu from "./components/DesktopMenu";
import ResourceMeter from "./components/ResourceMeter";
import WallpaperView from "./components/WallpaperView";
import MoonPhase from "./components/MoonPhase";
import Notifications from "./components/Notifications";
import { useDesktopNotifications } from "./hooks/useDesktopNotifications";
import { notify } from "./lib/notifications";
import SystemSequence from "./components/SystemSequence";
import WindowContent from "./components/WindowContent";
import { fuellen, texte } from "./data/texte";

const TASKBAR_HOEHE = 74;
const THEME_KEY = "miraos-theme";

function gespeichertesTheme(): ThemeName {
  const gespeichert = window.localStorage.getItem(THEME_KEY);
  return gespeichert && gespeichert in themes ? (gespeichert as ThemeName) : "darkPurple";
}

const WALLPAPER_KEY = "miraos-wallpaper";
const FENSTER_KEY = "miraos-windows";

type Position = { x: number; y: number };
type Groesse = { w: number; h: number };

// Cascade the start positions so new windows never sit exactly on top of each other.
function startPositionen() {
  return Object.fromEntries(
    apps.map(({ id }, index) => [id, { x: 80 + index * 40, y: 60 + index * 32 }]),
  ) as Record<AppId, Position>;
}

function gespeichertesWallpaper() {
  const gespeichert = window.localStorage.getItem(WALLPAPER_KEY);
  return wallpapers.some((wallpaper) => wallpaper.id === gespeichert) ? gespeichert! : wallpapers[0].id;
}

const appIds = new Set<string>(apps.map(({ id }) => id));
const istAppIdListe = (value: unknown): AppId[] =>
  Array.isArray(value) ? value.filter((id): id is AppId => typeof id === "string" && appIds.has(id)) : [];
const istZahl = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

// Restore open windows, their stacking, positions and sizes from the last visit.
function gespeicherteFenster() {
  const zustand = {
    offen: [] as AppId[],
    stapel: [] as AppId[],
    minimiert: [] as AppId[],
    maximiert: [] as AppId[],
    positionen: startPositionen(),
    groessen: {} as Partial<Record<AppId, Groesse>>,
  };
  try {
    const gespeichert = JSON.parse(window.localStorage.getItem(FENSTER_KEY) ?? "null") as Record<string, unknown> | null;
    if (!gespeichert || typeof gespeichert !== "object") return zustand;
    zustand.offen = istAppIdListe(gespeichert.offen);
    zustand.stapel = istAppIdListe(gespeichert.stapel).filter((id) => zustand.offen.includes(id));
    zustand.minimiert = istAppIdListe(gespeichert.minimiert).filter((id) => zustand.offen.includes(id));
    zustand.maximiert = istAppIdListe(gespeichert.maximiert).filter((id) => zustand.offen.includes(id));
    const positionen = (gespeichert.positionen ?? {}) as Record<string, Partial<Position>>;
    const groessen = (gespeichert.groessen ?? {}) as Record<string, Partial<Groesse>>;
    for (const { id } of apps) {
      const position = positionen[id];
      if (position && istZahl(position.x) && istZahl(position.y)) {
        // The screen may be smaller than last time: pull windows back into view.
        zustand.positionen[id] = {
          x: Math.min(Math.max(8, position.x), Math.max(8, window.innerWidth - 120)),
          y: Math.min(Math.max(0, position.y), Math.max(0, window.innerHeight - TASKBAR_HOEHE - 48)),
        };
      }
      const groesse = groessen[id];
      if (groesse && istZahl(groesse.w) && istZahl(groesse.h)) zustand.groessen[id] = { w: groesse.w, h: groesse.h };
    }
  } catch {
    // Broken data: start fresh.
  }
  return zustand;
}

function useIstMobil() {
  const [istMobil, setIstMobil] = useState(() => window.matchMedia("(max-width: 639px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const handleChange = (event: MediaQueryListEvent) => setIstMobil(event.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);
  return istMobil;
}

export default function App() {
  const [gespeichert] = useState(gespeicherteFenster);
  const [offeneApps, setOffeneApps] = useState<AppId[]>(gespeichert.offen);
  // Stacking order of the windows: the last entry is on top.
  const [fensterStapel, setFensterStapel] = useState<AppId[]>(gespeichert.stapel);
  const [aktivesFenster, setAktivesFenster] = useState<AppId | null>(null);
  const [themeName, setThemeName] = useState<ThemeName>(gespeichertesTheme);
  const [wallpaperId, setWallpaperId] = useState(gespeichertesWallpaper);
  const [kontextMenue, setKontextMenue] = useState<Position | null>(null);
  const [wirdHeruntergefahren, setWirdHeruntergefahren] = useState(false);
  const [wirdGestartet, setWirdGestartet] = useState(true);
  const [uhrzeit, setUhrzeit] = useState(new Date());
  const [ramUsage, setRamUsage] = useState(0);
  const [cpuUsage, setCpuUsage] = useState(0);
  const [online, setOnline] = useState(navigator.onLine);
  const [minimierteApps, setMinimierteApps] = useState<AppId[]>(gespeichert.minimiert);
  const [maximierteApps, setMaximierteApps] = useState<AppId[]>(gespeichert.maximiert);
  const [gaestebuchEintraege, setGaestebuchEintraege] = useState<GuestbookEntry[]>(() => {
    const gespeichert = window.localStorage.getItem("miraos-guestbook");
    if (!gespeichert) return [];
    try {
      const parsed: unknown = JSON.parse(gespeichert);
      return Array.isArray(parsed) ? parsed.filter(isGuestbookEntry) : [];
    } catch {
      return [];
    }
  });
  const [positionen, setPositionen] = useState(gespeichert.positionen);
  const [groessen, setGroessen] = useState(gespeichert.groessen);
  const dragInfo = useRef<{ id: AppId; offsetX: number; offsetY: number } | null>(null);
  const fensterElemente = useRef(new Map<AppId, HTMLElement>());
  const groesseVorher = useRef<{ id: AppId } & Groesse | null>(null);
  const istMobil = useIstMobil();
  useDesktopNotifications({ ready: !wirdGestartet && !wirdHeruntergefahren, online });
  const theme = themes[themeName];
  const wallpaper = wallpapers.find(({ id }) => id === wallpaperId) ?? wallpapers[0];

  useEffect(() => {
    window.localStorage.setItem("miraos-guestbook", JSON.stringify(gaestebuchEintraege));
  }, [gaestebuchEintraege]);

  useEffect(() => {
    window.localStorage.setItem(THEME_KEY, themeName);
  }, [themeName]);

  useEffect(() => {
    window.localStorage.setItem(WALLPAPER_KEY, wallpaperId);
  }, [wallpaperId]);

  useEffect(() => {
    window.localStorage.setItem(FENSTER_KEY, JSON.stringify({
      offen: offeneApps,
      stapel: fensterStapel,
      minimiert: minimierteApps,
      maximiert: maximierteApps,
      positionen,
      groessen,
    }));
  }, [offeneApps, fensterStapel, minimierteApps, maximierteApps, positionen, groessen]);

  // Windows are resized with the native CSS resize handle; remember the new size once the pointer is released.
  useEffect(() => {
    const handlePointerUp = () => {
      const vorher = groesseVorher.current;
      groesseVorher.current = null;
      if (!vorher) return;
      const element = fensterElemente.current.get(vorher.id);
      if (!element || element.dataset.maximiert === "true") return;
      const w = element.offsetWidth;
      const h = element.offsetHeight;
      if (w !== vorher.w || h !== vorher.h) setGroessen((aktuelle) => ({ ...aktuelle, [vorher.id]: { w, h } }));
    };
    window.addEventListener("pointerup", handlePointerUp);
    return () => window.removeEventListener("pointerup", handlePointerUp);
  }, []);

  const bootBeendet = useCallback(() => {
    setWirdGestartet(false);
  }, []);

  // update the clock
  useEffect(() => {
    const timer = window.setInterval(() => setUhrzeit(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Browsers do not expose real system CPU usage to normal web pages.
  useEffect(() => {
    const updateUsage = () => {
      const memory = (performance as Performance & {
        memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number };
      }).memory;
      const ram = memory
        ? Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
        : 38 + Math.round(Math.random() * 8);
      setRamUsage(Math.min(99, ram));

      // This shows browser activity, not the whole computer CPU usage.
      const time = performance.now();
      const activity = 8 + Math.round((Math.sin(time / 1400) + 1) * 7) + Math.round(Math.random() * 5);
      setCpuUsage(activity);
    };
    updateUsage();
    const timer = window.setInterval(updateUsage, 2000);
    return () => window.clearInterval(timer);
  }, []);

  // Keep the network status in sync with the browser connection.
  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  function fokussieren(id: AppId) {
    setAktivesFenster(id);
    setFensterStapel((aktuelle) => (aktuelle.at(-1) === id ? aktuelle : [...aktuelle.filter((appId) => appId !== id), id]));
  }

  function appOeffnen(id: AppId) {
    setOffeneApps((aktuelle) => (aktuelle.includes(id) ? aktuelle : [...aktuelle, id]));
    setMinimierteApps((aktuelle) => aktuelle.filter((appId) => appId !== id));
    fokussieren(id);
  }

  function fensterSchliessen(id: AppId) {
    setOffeneApps((aktuelle) => aktuelle.filter((appId) => appId !== id));
    setFensterStapel((aktuelle) => aktuelle.filter((appId) => appId !== id));
    setMinimierteApps((aktuelle) => aktuelle.filter((appId) => appId !== id));
    setMaximierteApps((aktuelle) => aktuelle.filter((appId) => appId !== id));
    setAktivesFenster((aktuelle) => (aktuelle === id ? null : aktuelle));
  }

  function fensterMinimieren(id: AppId) {
    setMinimierteApps((aktuelle) => (aktuelle.includes(id) ? aktuelle : [...aktuelle, id]));
    setAktivesFenster((aktuelle) => (aktuelle === id ? null : aktuelle));
  }

  function fensterMaximieren(id: AppId) {
    setMaximierteApps((aktuelle) =>
      aktuelle.includes(id) ? aktuelle.filter((appId) => appId !== id) : [...aktuelle, id],
    );
    setMinimierteApps((aktuelle) => aktuelle.filter((appId) => appId !== id));
    fokussieren(id);
  }

  // Taskbar behaves like a real OS: focus, restore, or minimize the active window.
  function taskbarKlick(id: AppId) {
    const istSichtbar = offeneApps.includes(id) && !minimierteApps.includes(id);
    if (istSichtbar && aktivesFenster === id) fensterMinimieren(id);
    else appOeffnen(id);
  }

  function alleMinimieren() {
    setMinimierteApps(offeneApps);
    setAktivesFenster(null);
  }

  function alleSchliessen() {
    setOffeneApps([]);
    setFensterStapel([]);
    setMinimierteApps([]);
    setMaximierteApps([]);
    setAktivesFenster(null);
  }

  function anordnungZuruecksetzen() {
    setPositionen(startPositionen());
    setGroessen({});
    setMaximierteApps([]);
  }

  const kontextMenueSchliessen = useCallback(() => setKontextMenue(null), []);

  // Right-click on the empty desktop opens the moonOS menu; windows keep the normal browser menu.
  function desktopKontextMenue(event: React.MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("[data-window], footer")) return;
    event.preventDefault();
    setKontextMenue({ x: event.clientX, y: event.clientY });
  }

  function fensterBewegen(event: React.PointerEvent<HTMLElement>) {
    if (!dragInfo.current) return;
    const { id, offsetX, offsetY } = dragInfo.current;
    // Keep at least part of the title bar reachable so windows can't get lost off-screen.
    const maxX = window.innerWidth - 120;
    const maxY = window.innerHeight - TASKBAR_HOEHE - 48;
    setPositionen((aktuelle) => ({
      ...aktuelle,
      [id]: {
        x: Math.min(maxX, Math.max(8, event.clientX - offsetX)),
        y: Math.min(maxY, Math.max(0, event.clientY - offsetY)),
      },
    }));
  }

  function dragStarten(event: React.PointerEvent<HTMLDivElement>, id: AppId) {
    fokussieren(id);
    if (istMobil || maximierteApps.includes(id) || event.button !== 0) return;
    const position = positionen[id];
    dragInfo.current = { id, offsetX: event.clientX - position.x, offsetY: event.clientY - position.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function dragBeenden() {
    dragInfo.current = null;
  }

  return (
    <main className={`relative h-[100dvh] overflow-hidden ${theme.desktop} font-sans ${theme.text}`} onPointerMove={fensterBewegen} onPointerUp={dragBeenden} onPointerCancel={dragBeenden} onContextMenu={desktopKontextMenue}>
      {/* wallpaper (keyed so switching swaps the media element cleanly) */}
      <WallpaperView key={wallpaper.id} wallpaper={wallpaper} />
      {/* dark overlay for better text */}
      <div className="pointer-events-none absolute inset-0 bg-black/25" />

      {/* render open windows */}
      {offeneApps.map((id) => {
        const app = apps.find((eintrag) => eintrag.id === id);
        if (!app) return null;
        const AppIcon = app.icon;
        const istMaximiert = istMobil || maximierteApps.includes(id);
        const istAktiv = aktivesFenster === id;
        const groesse = istMaximiert ? undefined : groessen[id];
        return (
          <section
            data-window
            data-maximiert={istMaximiert}
            ref={(element) => {
              if (element) fensterElemente.current.set(id, element);
              else fensterElemente.current.delete(id);
            }}
            className={`window-open ${minimierteApps.includes(id) ? "hidden" : ""} ${istMaximiert ? "fixed inset-x-2 bottom-[82px] top-2 w-auto" : "absolute max-h-[calc(100dvh-90px)] w-[600px] resize"} flex min-h-[220px] min-w-[280px] max-w-[calc(100%-16px)] flex-col overflow-auto rounded-2xl border shadow-[0_30px_80px_rgba(0,0,0,.35)] backdrop-blur-md transition-[border-color] ${istAktiv ? "border-white/20" : "border-black/10"}`}
            key={id}
            style={{
              ...(istMaximiert ? {} : { left: positionen[id].x, top: positionen[id].y }),
              ...(groesse ? { width: groesse.w, height: groesse.h } : {}),
              zIndex: 20 + fensterStapel.indexOf(id),
              backgroundColor: theme.window,
            }}
            onPointerDown={(event) => {
              fokussieren(id);
              groesseVorher.current = { id, w: event.currentTarget.offsetWidth, h: event.currentTarget.offsetHeight };
            }}
            aria-label={app.name}
          >
            <div
              className={`flex shrink-0 select-none items-center justify-between border-b border-black/10 px-4 py-3 ${istMaximiert ? "" : "cursor-grab active:cursor-grabbing"}`}
              style={{ backgroundColor: theme.panel }}
              onPointerDown={(event) => dragStarten(event, id)}
              onDoubleClick={() => !istMobil && fensterMaximieren(id)}
            >
              <div className={`flex items-center gap-2 text-sm font-bold ${istAktiv ? "" : "opacity-70"}`}><AppIcon size={17} /> {app.name}</div>
              <div className="flex items-center gap-1">
                <button className="rounded-md p-1.5 text-[#b5bac1] hover:bg-white/10 hover:text-white" onPointerDown={(event) => event.stopPropagation()} onClick={() => fensterMinimieren(id)} aria-label="Fenster minimieren" title="Minimieren"><Minus size={15} /></button>
                {!istMobil && (
                  <button className="rounded-md p-1.5 text-[#b5bac1] hover:bg-white/10 hover:text-white" onPointerDown={(event) => event.stopPropagation()} onClick={() => fensterMaximieren(id)} aria-label={istMaximiert ? "Fenster wiederherstellen" : "Fenster maximieren"} title={istMaximiert ? "Wiederherstellen" : "Maximieren"}>
                    {istMaximiert ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                  </button>
                )}
                <button className="rounded-md p-1.5 text-[#b5bac1] hover:bg-[#b85d7e]/70 hover:text-white" onPointerDown={(event) => event.stopPropagation()} onClick={() => fensterSchliessen(id)} aria-label="Fenster schließen" title="Schließen"><X size={18} /></button>
              </div>
            </div>
            <div className={`min-h-0 flex-1 bg-black/10 ${id === "terminal" ? "flex flex-col" : ""}`}>
              <WindowContent appId={id} theme={theme} themeName={themeName} onThemeChange={setThemeName} wallpaperId={wallpaperId} onWallpaperChange={setWallpaperId} onOpenApp={appOeffnen} onCloseApp={fensterSchliessen} guestbookEntries={gaestebuchEintraege} onAddGuestbookEntry={(entry) => {
                setGaestebuchEintraege((current) => [entry, ...current]);
                notify({ icon: "💌", title: fuellen(texte.benachrichtigungen.gaestebuchDanke.titel, { name: entry.name }), message: fuellen(texte.benachrichtigungen.gaestebuchDanke.text, { name: entry.name }) });
              }} />
            </div>
          </section>
        );
      })}

      {!wirdGestartet && !wirdHeruntergefahren && <Notifications bottomInset={TASKBAR_HOEHE} onOpenApp={appOeffnen} />}

      {kontextMenue && (
        <DesktopMenu
          x={kontextMenue.x}
          y={kontextMenue.y}
          bottomInset={TASKBAR_HOEHE}
          themeName={themeName}
          wallpaperId={wallpaperId}
          hasOpenWindows={offeneApps.length > 0}
          onThemeChange={setThemeName}
          onWallpaperChange={setWallpaperId}
          onOpenApp={appOeffnen}
          onMinimizeAll={alleMinimieren}
          onCloseAll={alleSchliessen}
          onResetLayout={anordnungZuruecksetzen}
          onClose={kontextMenueSchliessen}
        />
      )}

      {/* boot / shutdown screen */}
      {wirdGestartet && <SystemSequence type="boot" onDone={bootBeendet} />}
      {wirdHeruntergefahren && <SystemSequence type="shutdown" />}

      {/* bottom taskbar */}
      <footer className="absolute bottom-0 left-0 right-0 z-40 flex h-[74px] items-center justify-between gap-3 border-t border-black/10 px-3 shadow-[0_-8px_30px_rgba(43,42,35,.12)] backdrop-blur-xl sm:px-5" style={{ backgroundColor: theme.panel }}>
        <nav className="flex min-w-0 items-center gap-1 overflow-x-auto sm:gap-2" aria-label="Apps">
          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#292b29] text-white hover:bg-[#9a4b4b]" onClick={() => setWirdHeruntergefahren(true)} aria-label="Computer herunterfahren" title="Herunterfahren"><Power size={20} /></button>
          <div className="mx-1 h-9 w-px shrink-0 bg-white/10 sm:mx-2" />
          {apps.map(({ id, name, icon: Icon, color }) => {
            const istOffen = offeneApps.includes(id);
            return (
              <button
                className={`group relative grid h-12 w-12 shrink-0 place-items-center rounded-lg transition hover:-translate-y-1 sm:h-14 sm:w-14 ${istOffen ? "bg-white/15 shadow-sm" : "opacity-60 hover:bg-white/10 hover:opacity-100"} ${aktivesFenster === id ? "ring-2 ring-[#6b9b70]/60" : ""}`}
                key={id}
                onClick={() => taskbarKlick(id)}
                title={name}
                aria-label={`${name} öffnen`}
                aria-pressed={istOffen && !minimierteApps.includes(id)}
              >
                <span className={`absolute inset-2 rounded-md ${color} opacity-80 transition group-hover:opacity-100`} />
                <Icon className="relative" size={23} />
                {istOffen && <span className={`absolute bottom-0.5 h-1 rounded-full bg-white/80 transition-all ${aktivesFenster === id ? "w-4" : "w-1"}`} />}
              </button>
            );
          })}
        </nav>
        <div className={`flex shrink-0 items-center gap-5 text-2xl ${theme.muted}`}>
          <div className="flex items-center gap-2 text-base" title={online ? "Online" : "Offline"}>
            <span className={`h-3 w-3 rounded-full ${online ? "bg-[#6b9b70]" : "bg-[#b85d7e]"}`} />
            <span className="hidden md:inline">{online ? "Online" : "Offline"}</span>
          </div>
          <ResourceMeter label="CPU" value={cpuUsage} />
          <ResourceMeter label="RAM" value={ramUsage} />
          <MoonPhase now={uhrzeit} />
          <span className="hidden font-mono sm:inline">{uhrzeit.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      </footer>
    </main>
  );
}
