import { Lock } from "lucide-react";
import { themes } from "../../data/desktop";
import type { ThemeName } from "../../data/desktop";
import { projects } from "../../data/projects";

export default function ProjectsApp({ theme }: { theme: typeof themes[ThemeName] }) {
  return (
    <div className={`p-7 ${theme.text}`}>
      {/* header */}
      <div className="mb-6">
        <p className={`mb-1 font-mono text-xs uppercase tracking-widest ${theme.muted}`}>Projects</p>
        <h2 className="text-3xl font-bold tracking-tight">Things I&apos;ve built.</h2>
        <p className={`mt-2 text-sm leading-6 ${theme.muted}`}>
          A collection of projects, experiments and things I&apos;ve spent some of my time on.
        </p>
      </div>

      {/* projects */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {projects.map((project) => {
          const repoUrl = project.repo ? `https://github.com/Moonyra/${project.repo}` : undefined;
          return (
            <article
              key={project.name}
              className="group relative flex gap-4 rounded-2xl border border-white/10 bg-black/15 p-4 transition-all hover:-translate-y-0.5 hover:bg-black/25 hover:shadow-sm"
            >
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-black/10 text-xl">{project.icon}</div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">
                    {repoUrl ? (
                      // Stretched link: the whole card opens the repo.
                      <a className="after:absolute after:inset-0 after:rounded-2xl group-hover:underline" href={repoUrl} target="_blank" rel="noreferrer">
                        {project.name}
                      </a>
                    ) : project.name}
                  </h3>
                  <span className="rounded-full bg-[#b85d7e]/15 px-2 py-0.5 text-[10px] font-medium text-[#e6a8bd]">{project.type}</span>
                  {!repoUrl && (
                    <span className={`flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5 text-[10px] ${theme.muted}`}>
                      <Lock size={10} /> Private
                    </span>
                  )}
                </div>

                <p className={`mt-1 flex-1 text-sm leading-5 ${theme.muted}`}>{project.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {project.tech.map((tech) => (
                    <span key={tech} className={`rounded-md bg-black/15 px-2 py-1 text-[10px] ${theme.muted}`}>{tech}</span>
                  ))}
                  {project.demo && (
                    <a className="relative z-10 ml-auto rounded-md bg-[#8b5fbf]/30 px-2 py-1 text-[10px] font-semibold transition hover:bg-[#8b5fbf]/50" href={project.demo} target="_blank" rel="noreferrer">
                      Live ↗
                    </a>
                  )}
                </div>
              </div>

              {repoUrl && (
                <span className={`hidden text-xs transition-transform group-hover:translate-x-1 sm:block ${theme.muted}`} aria-hidden="true">↗</span>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
