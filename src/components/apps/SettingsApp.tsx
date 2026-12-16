import { themes, wallpapers } from "../../data/desktop";
import type { ThemeName } from "../../data/desktop";
import WallpaperView from "../WallpaperView";
import { texte } from "../../data/texte";

type SettingsAppProps = {
  theme: typeof themes[ThemeName];
  themeName: ThemeName;
  onThemeChange: (theme: ThemeName) => void;
  wallpaperId: string;
  onWallpaperChange: (id: string) => void;
};

export default function SettingsApp({ theme, themeName, onThemeChange, wallpaperId, onWallpaperChange }: SettingsAppProps) {
  return (
    <div className={`space-y-7 p-7 ${theme.text}`}>
      <section className="space-y-3">
        <div><h2 className="text-2xl font-bold">Settings</h2><p className={`mt-1 text-sm ${theme.muted}`}>{texte.settings.themeUntertitel}</p></div>
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(themes) as ThemeName[]).map((name) => (
            <button className={`rounded-xl border p-3 text-left transition hover:-translate-y-0.5 ${themeName === name ? "border-[#6b9b70] ring-2 ring-[#6b9b70]/30" : "border-black/10"}`} key={name} onClick={() => onThemeChange(name)} aria-pressed={themeName === name}>
              <span className={`mb-2 block h-12 rounded-lg ${themes[name].desktop}`} />
              <span className="text-sm font-semibold">{themes[name].name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div><h3 className="text-lg font-bold">Wallpaper</h3><p className={`mt-1 text-sm ${theme.muted}`}>{texte.settings.wallpaperUntertitel}</p></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {wallpapers.map((wallpaper) => (
            <button className={`rounded-xl border p-2 text-left transition hover:-translate-y-0.5 ${wallpaperId === wallpaper.id ? "border-[#6b9b70] ring-2 ring-[#6b9b70]/30" : "border-black/10"}`} key={wallpaper.id} onClick={() => onWallpaperChange(wallpaper.id)} aria-pressed={wallpaperId === wallpaper.id}>
              <span className="relative mb-2 block aspect-video overflow-hidden rounded-lg bg-black/30">
                <WallpaperView wallpaper={wallpaper} preview />
              </span>
              <span className="px-1 text-sm font-semibold">{wallpaper.name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
