import { useEffect, useRef } from "react";
import { notify } from "../lib/notifications";
import { useLanyard } from "./useLanyard";
import { fuellen, texte } from "../data/texte";


const BESUCHT_KEY = "miraos-visited";

// All the "system" notifications of moonOS: welcome, Discord status, song changes and connection changes.
export function useDesktopNotifications({ ready, online }: { ready: boolean; online: boolean }) {
  const { data } = useLanyard();
  const letzterSong = useRef<string | null | undefined>(undefined);
  const letzterStatus = useRef<string | undefined>(undefined);
  const letztesOnline = useRef(online);

  // Welcome after the boot screen.
  useEffect(() => {
    if (!ready) return;
    const schonBesucht = window.localStorage.getItem(BESUCHT_KEY) !== null;
    window.localStorage.setItem(BESUCHT_KEY, new Date().toISOString());
    const willkommen = window.setTimeout(() => {
      notify(schonBesucht
        ? { icon: "🌙", title: texte.benachrichtigungen.willkommenZurueck.titel, message: texte.benachrichtigungen.willkommenZurueck.text }
        : { icon: "👋", title: texte.benachrichtigungen.willkommen.titel, message: texte.benachrichtigungen.willkommen.text, app: "about" });
    }, 700);
    return () => window.clearTimeout(willkommen);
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
          title: texte.benachrichtigungen.hoertGerade.titel,
          message: fuellen(texte.benachrichtigungen.hoertGerade.text, { song: data.spotify.song, artist: data.spotify.artist.replaceAll(";", ",") }),
          app: "music",
        });
      }
      if (letzterStatus.current !== data.discord_status) {
        const kamOnline = letzterStatus.current === "offline";
        notify({
          icon: data.discord_status === "offline" ? "💤" : kamOnline ? "🟢" : "🔔",
          title: { online: texte.benachrichtigungen.jetztOnline, idle: texte.benachrichtigungen.jetztAbwesend, dnd: texte.benachrichtigungen.jetztNichtStoeren, offline: texte.benachrichtigungen.jetztOffline }[data.discord_status],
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
      ? { icon: "📶", title: texte.benachrichtigungen.wiederOnline.titel, message: texte.benachrichtigungen.wiederOnline.text }
      : { icon: "📡", title: texte.benachrichtigungen.offline.titel, message: texte.benachrichtigungen.offline.text });
  }, [online]);
}
