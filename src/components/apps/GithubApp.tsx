import { useState } from "react";
import { GitBranch, GitFork, Star } from "lucide-react";
import { themes } from "../../data/desktop";
import type { ThemeName } from "../../data/desktop";
import { projects } from "../../data/projects";
import { GITHUB_USER, relativeZeit, useGithub } from "../../hooks/useGithub";
import type { GithubEvent } from "../../hooks/useGithub";
import { texte } from "../../data/texte";

const langColor: Record<string, string> = {
  Python: "#3572a5",
  "C#": "#178600",
  Java: "#b07219",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
};

function repoName(event: GithubEvent) {
  const [owner, name] = event.repo.name.split("/");
  return owner === GITHUB_USER ? name : event.repo.name;
}

// Turns a raw GitHub event into a short line like "🚀 Pushed 2 commits to VrcPresence".
function eventText(event: GithubEvent): string | null {
  const repo = repoName(event);
  switch (event.type) {
    case "PushEvent": {
      const anzahl = event.payload.size;
      return `🚀 Pushed ${anzahl ? `${anzahl} commit${anzahl === 1 ? "" : "s"} ` : ""}to ${repo}`;
    }
    case "CreateEvent":
      return event.payload.ref_type === "repository" ? `✨ Created ${repo}` : `🌱 Created ${event.payload.ref_type} ${event.payload.ref ?? ""} in ${repo}`;
    case "PublicEvent": return `🔓 Made ${repo} public`;
    case "WatchEvent": return `⭐ Starred ${repo}`;
    case "ForkEvent": return `🍴 Forked ${repo}`;
    case "ReleaseEvent": return `📦 Released a new version of ${repo}`;
    case "IssuesEvent": return `🐛 ${event.payload.action === "closed" ? "Closed" : "Opened"} an issue in ${repo}`;
    case "PullRequestEvent": return `🔀 ${event.payload.action === "closed" ? "Closed" : "Opened"} a pull request in ${repo}`;
    case "DeleteEvent": return null;
    default: return `📝 Activity in ${repo}`;
  }
}

export default function GithubApp({ theme }: { theme: typeof themes[ThemeName] }) {
  const { loading, error, data } = useGithub();
  const [jetzt] = useState(() => Date.now());
  const repos = (data?.repos ?? []).filter((repo) => !repo.fork && repo.name !== GITHUB_USER);
  const aktivitaet = (data?.events ?? [])
    .map((event) => ({ event, text: eventText(event) }))
    .filter((eintrag): eintrag is { event: GithubEvent; text: string } => eintrag.text !== null)
    .slice(0, 6);

  return (
    <div className={`space-y-5 p-7 ${theme.text}`}>
      {/* profile header */}
      <div className="flex items-center gap-4">
        {data ? (
          <img className="h-16 w-16 rounded-2xl object-cover shadow-md" src={data.user.avatar_url} alt="GitHub-Avatar von Moonyra" />
        ) : (
          <div className={`grid h-16 w-16 place-items-center rounded-2xl bg-black/15 ${loading ? "animate-pulse" : ""}`}><GitBranch size={28} /></div>
        )}
        <div className="min-w-0">
          <p className={`mb-1 font-mono text-xs uppercase tracking-widest ${theme.muted}`}>GitHub · @{GITHUB_USER}</p>
          <h2 className="text-2xl font-bold">{texte.github.titel}</h2>
          <p className={`mt-1 text-sm ${theme.muted}`}>{data?.user.bio ?? texte.github.ersatzBio}</p>
        </div>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Repos", value: data?.user.public_repos },
          { label: "Followers", value: data?.user.followers },
          { label: "Following", value: data?.user.following },
          { label: "Since", value: data ? new Date(data.user.created_at).getFullYear() : undefined },
        ].map(({ label, value }) => (
          <div className="rounded-xl border border-white/10 bg-black/15 px-3 py-2.5" key={label}>
            <p className="text-xl font-bold tabular-nums">{value ?? (loading ? "…" : "–")}</p>
            <p className={`text-xs ${theme.muted}`}>{label}</p>
          </div>
        ))}
      </div>

      {error && (
        <p className="rounded-xl bg-[#b85d7e]/15 px-4 py-2 text-xs text-[#e6a8bd]">
          GitHub is not responding right now{data ? " — showing the last saved data." : "."}
        </p>
      )}

      {/* repositories */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="font-semibold">Repositories</h3>
          {data && <span className={`text-xs ${theme.muted}`}>updated {relativeZeit(new Date(data.fetchedAt).toISOString(), jetzt)}</span>}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {loading && !data && Array.from({ length: 4 }, (_, index) => <div className="h-[92px] animate-pulse rounded-xl bg-black/15" key={index} />)}
          {repos.map((repo) => {
            const beschreibung = repo.description ?? projects.find((project) => project.repo === repo.name)?.description;
            return (
              <a className="group flex flex-col rounded-xl border border-white/10 bg-black/15 p-3 transition hover:-translate-y-0.5 hover:bg-black/25" href={repo.html_url} target="_blank" rel="noreferrer" key={repo.name}>
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold group-hover:underline">{repo.name}</span>
                  <span className={`text-xs ${theme.muted}`}>↗</span>
                </span>
                {beschreibung && <span className={`mt-1 line-clamp-2 flex-1 text-xs leading-5 ${theme.muted}`}>{beschreibung}</span>}
                <span className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] ${theme.muted}`}>
                  {repo.language && (
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: langColor[repo.language] ?? "#80848e" }} />
                      {repo.language}
                    </span>
                  )}
                  {repo.stargazers_count > 0 && <span className="flex items-center gap-1"><Star size={11} /> {repo.stargazers_count}</span>}
                  {repo.forks_count > 0 && <span className="flex items-center gap-1"><GitFork size={11} /> {repo.forks_count}</span>}
                  <span>Updated {relativeZeit(repo.pushed_at, jetzt)}</span>
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* recent activity */}
      {aktivitaet.length > 0 && (
        <section>
          <h3 className="mb-3 font-semibold">Recent activity</h3>
          <ol className="space-y-1.5 border-l border-white/10 pl-4">
            {aktivitaet.map(({ event, text }) => (
              <li className="relative text-sm" key={event.id}>
                <span className="absolute -left-[21px] top-2 h-2 w-2 rounded-full bg-[#8b5fbf]" />
                <a className="hover:underline" href={`https://github.com/${event.repo.name}`} target="_blank" rel="noreferrer">{text}</a>
                <span className={`ml-2 text-xs ${theme.muted}`}>{relativeZeit(event.created_at, jetzt)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* contribution graph */}
      <section className="rounded-2xl border border-white/10 bg-black/15 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-semibold">Contribution activity</p>
            <p className={`text-xs ${theme.muted}`}>Live data from github.com/{GITHUB_USER.toLowerCase()}</p>
          </div>
          <GitBranch size={18} className={theme.muted} />
        </div>
        <div className="overflow-x-auto rounded-lg bg-black/20 p-3">
          <img className="h-[150px] min-w-[720px] max-w-none" src={`https://ghchart.rshah.org/7c3aed/${GITHUB_USER}`} alt={`GitHub Contribution Graph für ${GITHUB_USER}`} />
        </div>
      </section>

      <a
        className="inline-flex items-center gap-2 rounded-xl bg-[#292b29] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#4c5149]"
        href={`https://github.com/${GITHUB_USER}`}
        target="_blank"
        rel="noreferrer"
      >
        <GitBranch size={16} />
        {texte.github.button}
        <span className="ml-1">↗</span>
      </a>
    </div>
  );
}
