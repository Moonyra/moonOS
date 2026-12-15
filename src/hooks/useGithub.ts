import { useEffect, useState } from "react";

export const GITHUB_USER = "Moonyra";
const CACHE_KEY = "miraos-github";
// The public GitHub API allows 60 requests per hour per visitor, so responses are cached for a while.
const CACHE_MS = 10 * 60 * 1000;

export type GithubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  html_url: string;
};

export type GithubRepo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  homepage: string | null;
};

export type GithubEvent = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: { action?: string; ref_type?: string; ref?: string | null; size?: number };
};

export type GithubData = { user: GithubUser; repos: GithubRepo[]; events: GithubEvent[]; fetchedAt: number };

type GithubState = { loading: boolean; error: boolean; data: GithubData | null };

function ausCache(): GithubData | null {
  try {
    const cached = JSON.parse(window.localStorage.getItem(CACHE_KEY) ?? "null") as GithubData | null;
    return cached && typeof cached.fetchedAt === "number" && cached.user ? cached : null;
  } catch {
    return null;
  }
}

async function holen<T>(pfad: string): Promise<T> {
  const response = await fetch(`https://api.github.com${pfad}`, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`GitHub ${response.status}`);
  return response.json() as Promise<T>;
}

export function useGithub() {
  const [state, setState] = useState<GithubState>(() => {
    const cached = ausCache();
    const frisch = cached !== null && Date.now() - cached.fetchedAt < CACHE_MS;
    return { loading: !frisch, error: false, data: cached };
  });
  const brauchtDaten = state.loading;

  useEffect(() => {
    if (!brauchtDaten) return;
    let abgebrochen = false;
    Promise.all([
      holen<GithubUser>(`/users/${GITHUB_USER}`),
      holen<GithubRepo[]>(`/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`),
      holen<GithubEvent[]>(`/users/${GITHUB_USER}/events/public?per_page=30`),
    ])
      .then(([user, repos, events]) => {
        const data: GithubData = { user, repos, events, fetchedAt: Date.now() };
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        if (!abgebrochen) setState({ loading: false, error: false, data });
      })
      .catch(() => {
        // Rate limit or offline: keep showing older cached data if there is any.
        if (!abgebrochen) setState((aktuell) => ({ ...aktuell, loading: false, error: true }));
      });
    return () => {
      abgebrochen = true;
    };
  }, [brauchtDaten]);

  return state;
}

// "3 days ago" style timestamps.
export function relativeZeit(iso: string, jetzt: number) {
  const sekunden = Math.round((new Date(iso).getTime() - jetzt) / 1000);
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const stufen: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [einheit, groesse] of stufen) {
    if (Math.abs(sekunden) >= groesse) return format.format(Math.round(sekunden / groesse), einheit);
  }
  return "just now";
}
