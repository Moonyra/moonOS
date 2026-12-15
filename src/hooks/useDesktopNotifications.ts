import { useEffect, useRef } from "react";
import { notify } from "../lib/notifications";
import { useLanyard } from "./useLanyard";

const statusText = { online: "online", idle: "away", dnd: "on do not disturb", offline: "offline" } as const;

const BESUCHT_KEY = "miraos-visited";
const BEOBACHTET_KEY = "miraos-observed";

// All the "system" notifications of moonOS: welcome, Discord status, song changes and connection changes.
export function useDesktopNotifications({ ready, online }: { ready: boolean; online: boolean }) {
  const { data } = useLanyard();
  const letzterSong = useRef<string | null | undefined>(undefined);
  const letzterStatus = useRef<string | undefined>(undefined);
  const letztesOnline = useRef(online);

  // Welcome after the boot screen, plus a little wink later on (once per browser session).
  useEffect(() => {
    if (!ready) return;
    const schonBesucht = window.localStorage.getItem(BESUCHT_KEY) !== null;
    window.localStorage.setItem(BESUCHT_KEY, new Date().toISOString());
    const willkommen = window.setTimeout(() => {
      notify(schonBesucht
        ? { icon: "🌙", title: "Welcome back to moonOS!", message: "Your windows are right where you left them." }
        : { icon: "👋", title: "Welcome to moonOS!", message: "Open apps from the taskbar or right-click the desktop for options.", app: "about" });
    }, 700);
    const beobachtet = window.sessionStorage.getItem(BEOBACHTET_KEY) === null
      ? window.setTimeout(() => {
        window.sessionStorage.setItem(BEOBACHTET_KEY, "1");
        notify({ icon: "👀", title: "Moonyra is observing you..", message: "Leave a note in the guestbook while you're here ✨", app: "guestbook" });
      }, 30_000)
      : undefined;
    return () => {
      window.clearTimeout(willkommen);
      window.clearTimeout(beobachtet);
    };
  }, [ready]);

  // Discord status and Spotify changes from Lanyard. The first response only sets the baseline.
  useEffect(() => {
    if (!data) return;
    const songKey = data.spotify ? `${data.spotify.track_id ?? data.spotify.song}` : null;
    const istErsterStand = letzterSong.current === undefined;

    if (!istErsterStand && ready) {
      if (songKey && songKey !== letzterSong.current && data.spotify) {
        notify({
          icon: "🎧",
          image: data.spotify.album_art_url ?? undefined,
          title: "Moonyra is listening to",
          message: `${data.spotify.song} – ${data.spotify.artist.replaceAll(";", ",")}`,
          app: "music",
        });
      }
      if (letzterStatus.current !== data.discord_status) {
        const kamOnline = letzterStatus.current === "offline";
        notify({
          icon: data.discord_status === "offline" ? "💤" : kamOnline ? "🟢" : "🔔",
          title: data.discord_status === "offline" ? "Moonyra went offline" : kamOnline ? "Moonyra is now online" : `Moonyra is now ${statusText[data.discord_status]}`,
          app: "about",
        });
      }
    }

    letzterSong.current = songKey;
    letzterStatus.current = data.discord_status;
  }, [data, ready]);

  // Network status of the visitor.
  useEffect(() => {
    if (online === letztesOnline.current) return;
    letztesOnline.current = online;
    notify(online
      ? { icon: "📶", title: "Back online", message: "Connection restored." }
      : { icon: "📡", title: "You're offline", message: "Some live features (GitHub, Discord) are paused." });
  }, [online]);
}
