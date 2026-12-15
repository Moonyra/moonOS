import { useEffect, useLayoutEffect, useRef } from "react";
import { Check, LayoutGrid, Minus, RotateCcw, Settings, Terminal, X } from "lucide-react";
import { themes, wallpapers } from "../data/desktop";
import type { AppId, ThemeName } from "../data/desktop";

type DesktopMenuProps = {
  x: number;
  y: number;
  bottomInset: number;
  themeName: ThemeName;
  wallpaperId: string;
  hasOpenWindows: boolean;
  onThemeChange: (theme: ThemeName) => void;
  onWallpaperChange: (id: string) => void;
  onOpenApp: (id: AppId) => void;
  onMinimizeAll: () => void;
  onCloseAll: () => void;
  onResetLayout: () => void;
  onClose: () => void;
};

const themeSwatch: Record<ThemeName, string> = {
  darkPurple: "#8b5fbf",
  blossom: "#e6a8bd",
  darkBlue: "#4c7bbf",
  dark: "#6b9b70",
};

export default function DesktopMenu(props: DesktopMenuProps) {
  const { x, y, bottomInset, onClose } = props;
  const menuRef = useRef<HTMLDivElement>(null);

  // Keep the menu fully on screen, flipping it left/up when opened near an edge.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const { width, height } = menu.getBoundingClientRect();
    const maxX = window.innerWidth - width - 8;
    const maxY = window.innerHeight - bottomInset - height - 8;
    menu.style.left = `${Math.max(8, x > maxX ? x - width : x)}px`;
    menu.style.top = `${Math.max(8, y > maxY ? Math.max(8, maxY) : y)}px`;
  }, [x, y, bottomInset]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) onClose();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("resize", onClose);
    window.addEventListener("blur", onClose);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", onClose);
      window.removeEventListener("blur", onClose);
    };
  }, [onClose]);

  function run(action: () => void) {
    action();
    onClose();
  }

  const itemClass = "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm text-[#dbdee1] transition hover:bg-[#8b5fbf]/30 hover:text-white disabled:pointer-events-none disabled:opacity-40";
  const labelClass = "px-2.5 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-[#949ba4]";

  return (
    <div
      ref={menuRef}
      className="window-open fixed z-[90] w-60 rounded-xl border border-white/10 bg-[#1a1720]/95 p-1.5 shadow-[0_20px_60px_rgba(0,0,0,.55)] backdrop-blur-xl"
      style={{ left: x, top: y }}
      role="menu"
      aria-label="Desktop-Menü"
      onContextMenu={(event) => event.preventDefault()}
    >
      <p className={labelClass}>Hintergrund</p>
      {wallpapers.map((wallpaper) => (
        <button className={itemClass} key={wallpaper.id} role="menuitemradio" aria-checked={props.wallpaperId === wallpaper.id} onClick={() => run(() => props.onWallpaperChange(wallpaper.id))}>
          <span className="grid w-4 place-items-center">{props.wallpaperId === wallpaper.id && <Check size={14} />}</span>
          {wallpaper.name}
        </button>
      ))}

      <p className={labelClass}>Theme</p>
      <div className="flex gap-1.5 px-2.5 pb-1.5 pt-0.5">
        {(Object.keys(themes) as ThemeName[]).map((name) => (
          <button
            className={`h-7 w-7 rounded-full border-2 transition hover:scale-110 ${props.themeName === name ? "border-white" : "border-transparent"}`}
            key={name}
            style={{ backgroundColor: themeSwatch[name] }}
            onClick={() => props.onThemeChange(name)}
            title={themes[name].name}
            role="menuitemradio"
            aria-checked={props.themeName === name}
            aria-label={`Theme ${themes[name].name}`}
          />
        ))}
      </div>

      <div className="my-1 h-px bg-white/10" />
      <button className={itemClass} role="menuitem" onClick={() => run(() => props.onOpenApp("settings"))}><Settings size={15} /> Einstellungen öffnen</button>
      <button className={itemClass} role="menuitem" onClick={() => run(() => props.onOpenApp("terminal"))}><Terminal size={15} /> Terminal öffnen</button>

      <div className="my-1 h-px bg-white/10" />
      <button className={itemClass} role="menuitem" disabled={!props.hasOpenWindows} onClick={() => run(props.onMinimizeAll)}><Minus size={15} /> Alle minimieren</button>
      <button className={itemClass} role="menuitem" disabled={!props.hasOpenWindows} onClick={() => run(props.onCloseAll)}><X size={15} /> Alle schließen</button>
      <button className={itemClass} role="menuitem" onClick={() => run(props.onResetLayout)}><RotateCcw size={15} /> Fenster zurücksetzen</button>
      <p className="flex items-center gap-1.5 px-2.5 pb-1 pt-2 text-[10px] text-[#6d6878]"><LayoutGrid size={11} /> moonOS 1.1</p>
    </div>
  );
}
