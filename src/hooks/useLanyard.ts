import { useSyncExternalStore } from "react";
import { DISCORD_USER_ID } from "../data/desktop";

export type DiscordStatus = "online" | "idle" | "dnd" | "offline";

export type SpotifyInfo = {
  song: string;
  artist: string;
  album: string;
  album_art_url: string | null;
  track_id: string | null;
  timestamps: { start: number; end: number };
};

export type LanyardActivity = {
  type: number;
  name: string;
  state?: string;
  details?: string;
  emoji?: { name: string };
};

export type LanyardData = {
  discord_status: DiscordStatus;
  listening_to_spotify: boolean;
  spotify: SpotifyInfo | null;
  activities: LanyardActivity[];
};

export type LanyardState = {
  configured: boolean;
  loading: boolean;
  data: LanyardData | null;
  // Lanyard error code, e.g. "user_not_monitored" when the account hasn't joined the Lanyard server.
  error: string | null;
};

const POLL_MS = 15_000;

let state: LanyardState = { configured: DISCORD_USER_ID !== "", loading: DISCORD_USER_ID !== "", data: null, error: null };
const listeners = new Set<() => void>();
let timer: number | undefined;

function setState(next: LanyardState) {
  state = next;
  listeners.forEach((listener) => listener());
}

async function fetchStatus() {
  try {
    const response = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`);
    const json = (await response.json()) as { success: boolean; data?: LanyardData; error?: { code: string } };
    const ok = json.success && json.data;
    setState({ ...state, loading: false, data: ok ? json.data! : null, error: ok ? null : json.error?.code ?? "unknown" });
  } catch {
    // Network hiccup: keep the last known data instead of flickering to "offline".
    setState({ ...state, loading: false });
  }
}

// One shared poller for every component that shows Discord data; it only runs while someone is subscribed.
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (state.configured && timer === undefined) {
    void fetchStatus();
    timer = window.setInterval(fetchStatus, POLL_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

export function useLanyard() {
  return useSyncExternalStore(subscribe, () => state);
}

export const statusInfo: Record<DiscordStatus, { label: string; color: string }> = {
  online: { label: "Online", color: "bg-[#23a55a]" },
  idle: { label: "Abwesend", color: "bg-[#f0b232]" },
  dnd: { label: "Bitte nicht stören", color: "bg-[#f23f43]" },
  offline: { label: "Offline", color: "bg-[#80848e]" },
};

// Short human-readable line for what Moony is doing right now.
export function activityText(data: LanyardData): string | null {
  const custom = data.activities.find((activity) => activity.type === 4);
  if (custom?.state) return `${custom.emoji?.name ? `${custom.emoji.name} ` : ""}${custom.state}`;
  if (data.spotify) return `🎧 Listening to ${data.spotify.song} – ${data.spotify.artist}`;
  const game = data.activities.find((activity) => activity.type === 0);
  if (game) return `🎮 Playing ${game.name}`;
  return null;
}
