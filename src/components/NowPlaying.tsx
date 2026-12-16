import { useEffect, useState } from "react";
import { Disc3 } from "lucide-react";
import { useLanyard } from "../hooks/useLanyard";
import { texte } from "../data/texte";

function zeit(ms: number) {
  const sekunden = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(sekunden / 60)}:${String(sekunden % 60).padStart(2, "0")}`;
}

// Live "currently listening" card fed by Discord's Spotify presence via Lanyard.
export default function NowPlaying({ muted }: { muted: string }) {
  const { configured, loading, data } = useLanyard();
  const spotify = data?.spotify ?? null;
  const [jetzt, setJetzt] = useState(() => Date.now());

  useEffect(() => {
    if (!spotify) return;
    const timer = window.setInterval(() => setJetzt(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [spotify]);

  if (!configured) return null;

  if (loading) {
    return <div className="mb-6 h-[104px] animate-pulse rounded-2xl bg-black/20" aria-label="Lade gerade gehörtes Lied" />;
  }

  if (!spotify) {
    return (
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-dashed border-white/10 px-4 py-4">
        <Disc3 className={muted} size={22} />
        <div>
          <p className={`text-xs font-semibold uppercase tracking-wider ${muted}`}>{texte.music.geradeGehoert}</p>
          <p className="text-sm">{texte.music.nichtsLaeuft}</p>
        </div>
      </div>
    );
  }

  const { start, end } = spotify.timestamps;
  const dauer = end - start;
  const vergangen = Math.min(dauer, Math.max(0, jetzt - start));
  const artists = spotify.artist.replaceAll(";", ",");
  const trackUrl = spotify.track_id ? `https://open.spotify.com/track/${spotify.track_id}` : undefined;

  return (
    <a
      className="group mb-6 flex gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-[#1ed760]/15 to-black/20 p-3 ring-1 ring-[#1ed760]/25 transition hover:ring-[#1ed760]/50"
      href={trackUrl}
      target="_blank"
      rel="noreferrer"
    >
      {spotify.album_art_url ? (
        <img className="h-20 w-20 shrink-0 rounded-xl object-cover shadow-lg" src={spotify.album_art_url} alt={`Cover von ${spotify.album}`} />
      ) : (
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-black/30"><Disc3 size={28} /></div>
      )}
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <p className="mb-0.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#1ed760]">
          <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
            <span className="h-full w-[3px] animate-pulse rounded-sm bg-[#1ed760]" />
            <span className="h-2/3 w-[3px] animate-pulse rounded-sm bg-[#1ed760] [animation-delay:200ms]" />
            <span className="h-1/2 w-[3px] animate-pulse rounded-sm bg-[#1ed760] [animation-delay:400ms]" />
          </span>
          {texte.music.geradeGehoert}
        </p>
        <p className="truncate font-bold group-hover:underline">{spotify.song}</p>
        <p className={`truncate text-xs ${muted}`}>{artists} · {spotify.album}</p>
        <div className="mt-2 flex items-center gap-2 font-mono text-[10px] tabular-nums">
          <span className={muted}>{zeit(vergangen)}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-[#1ed760] transition-[width] duration-1000 ease-linear" style={{ width: `${dauer > 0 ? (vergangen / dauer) * 100 : 0}%` }} />
          </div>
          <span className={muted}>{zeit(dauer)}</span>
        </div>
      </div>
    </a>
  );
}
