import type { Wallpaper } from "../data/desktop";

// Renders a wallpaper filling its (positioned) parent: as the desktop background or as a small preview.
export default function WallpaperView({ wallpaper, preview = false }: { wallpaper: Wallpaper; preview?: boolean }) {
  const className = "pointer-events-none absolute inset-0 h-full w-full object-cover";

  if (wallpaper.kind === "css") {
    return <div className={className} style={{ background: wallpaper.css }} aria-hidden="true" />;
  }

  if (wallpaper.kind === "image") {
    return <img className={className} style={{ objectPosition: wallpaper.position }} src={wallpaper.src} alt="" aria-hidden="true" />;
  }

  // Previews show a still frame instead of playing a second copy of the video.
  return preview
    ? <video className={className} src={`${wallpaper.src}#t=1`} muted playsInline preload="metadata" aria-hidden="true" />
    : <video className={className} src={wallpaper.src} autoPlay loop muted playsInline aria-hidden="true" />;
}
