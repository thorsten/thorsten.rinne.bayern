import { formatNumber, relativeTime } from "@/lib/format";
import type { Project } from "@/lib/types";
import { BrowserFrame, CheckDot, LanguageDot, ReleaseLink } from "./ui";

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <dd className="font-display text-[34px] leading-tight font-bold">{formatNumber(value)}</dd>
      <dt className="text-[13px] text-muted">{label}</dt>
    </div>
  );
}

export function Featured({ project, now }: { project: Project; now: string }) {
  return (
    <section
      aria-label="Projekt im Fokus"
      className="mt-18 flex flex-wrap overflow-hidden rounded-3xl border border-line bg-card"
    >
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5 p-7 sm:p-12">
        <span className="font-mono text-xs tracking-[0.08em] text-leaf uppercase">
          Im Fokus · {project.category}
        </span>
        <h2 className="font-display text-[clamp(36px,4.4vw,60px)] leading-none font-bold tracking-[-0.03em]">
          {project.name}
        </h2>
        <p className="max-w-[460px] text-[17px] text-muted">{project.description}</p>
        <dl className="mt-1 flex flex-wrap gap-x-9 gap-y-3">
          <Stat value={project.forks} label="Forks" />
          <Stat value={project.openPullRequests} label="Offene PRs" />
          <Stat value={project.commits30} label="Commits · 30 Tage" />
        </dl>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
          {project.language && (
            <span className="flex items-center gap-1.5">
              <LanguageDot color={project.languageColor} />
              {project.language}
            </span>
          )}
          {project.license && (
            <span className="rounded-md border border-line px-2 py-0.5 font-mono text-xs">
              {project.license}
            </span>
          )}
          {project.release && <ReleaseLink project={project} />}
          <span className="flex items-center gap-1.5">
            Letzter Commit
            <CheckDot state={project.checks} prefix={`CI ${project.name}`} />
            {relativeTime(project.lastCommit, now)}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          {project.website && (
            <a
              href={`https://${project.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center rounded-[10px] bg-lime px-5 font-semibold text-ink no-underline"
            >
              Website öffnen
            </a>
          )}
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center rounded-[10px] border border-line px-5 font-semibold text-ink no-underline"
          >
            Repository
          </a>
        </div>
        {project.ecosystem.length > 0 && (
          <div className="mt-3 border-t border-line pt-4">
            <div className="font-mono text-xs tracking-[0.08em] text-muted uppercase">
              Ökosystem · {project.ecosystem.length} weitere Repositories
            </div>
            <div className="flex flex-wrap gap-x-5">
              {project.ecosystem.map((link) => (
                <a
                  key={link.repo}
                  href={`https://github.com/${link.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 text-sm font-semibold"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
      <div
        aria-hidden="true"
        className="relative min-h-[380px] flex-[1_1_440px] overflow-hidden bg-linear-to-b from-skel to-card"
      >
        <span className="absolute top-7 left-8 font-mono text-xs tracking-[0.08em] uppercase">
          {project.website ?? project.repo}
        </span>
        <div className="absolute top-[76px] -right-12 -bottom-10 left-12">
          <BrowserFrame
            address={project.website ?? `github.com/${project.repo}`}
            screenshot={project.screenshot}
            large
          />
        </div>
      </div>
    </section>
  );
}
