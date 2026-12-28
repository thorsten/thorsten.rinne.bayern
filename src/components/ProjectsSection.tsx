"use client";

import { ALL, categories, filterByCategory, groupByCategory } from "@/lib/aggregate";
import { relativeTime } from "@/lib/format";
import type { Project } from "@/lib/types";
import { useState } from "react";
import {
  BrowserFrame,
  CheckDot,
  Eyebrow,
  LanguageDot,
  ReleaseLink,
  Sparkline,
  StatusDot,
} from "./ui";

type View = "cards" | "list";

const pill =
  "min-h-11 cursor-pointer rounded-full border px-[18px] text-sm font-medium transition-colors aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white";

function LastCommit({ project, now }: { project: Project; now: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <CheckDot state={project.checks} prefix={`CI ${project.name}`} />
      {relativeTime(project.lastCommit, now)}
    </span>
  );
}

function Meta({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
      {project.language && (
        <span className="flex items-center gap-1.5">
          <LanguageDot color={project.languageColor} />
          {project.language}
        </span>
      )}
      {project.license && <span className="font-mono text-xs">{project.license}</span>}
      {project.release && <ReleaseLink project={project} />}
    </div>
  );
}

function Links({ project, plain = false }: { project: Project; plain?: boolean }) {
  const button =
    "flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold no-underline border";
  return (
    <div className={`flex flex-wrap items-center ${plain ? "gap-x-5" : "gap-2.5"}`}>
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Repository von ${project.name}`}
        className={plain ? "py-3 font-semibold" : `${button} border-line text-ink`}
      >
        Repository
      </a>
      {project.website && (
        <a
          href={`https://${project.website}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Website von ${project.name}`}
          className={plain ? "py-3 font-semibold" : `${button} border-ink bg-ink text-white`}
        >
          {plain ? "Website" : "Website öffnen"}
        </a>
      )}
      {!plain && project.status && (
        <span className="flex items-center gap-1.5 text-[13px] text-muted">
          <StatusDot ok={project.status.ok} />
          {project.status.ok ? `erreichbar · ${project.status.ms} ms` : "nicht erreichbar"}
        </span>
      )}
    </div>
  );
}

function Card({ project, now }: { project: Project; now: string }) {
  return (
    <article
      className={`flex flex-col overflow-hidden rounded-[20px] border border-line bg-card transition-[border-color,translate] hover:-translate-y-[3px] hover:border-leaf motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${project.wide ? "md:col-span-2" : ""}`}
    >
      <div
        aria-hidden="true"
        className="relative h-[210px] overflow-hidden bg-linear-to-b from-skel to-card"
      >
        <span className="absolute top-4 left-3.5 font-mono text-[11px] tracking-[0.08em] uppercase">
          {project.category}
        </span>
        <div className="absolute top-12 -right-7 -bottom-6 left-3">
          <BrowserFrame
            address={project.website ?? `github.com/${project.repo}`}
            screenshot={project.screenshot}
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3.5 p-6">
        <h3 className="font-display text-[26px] leading-[1.1] font-bold tracking-[-0.02em]">
          {project.name}
        </h3>
        <p className="flex-1 text-muted">{project.description}</p>
        <Meta project={project} />
        <div className="flex items-end justify-between gap-4 border-y border-line py-4">
          <dl className="flex gap-7">
            <div>
              <dd className="font-display text-[28px] leading-none font-bold">
                {project.openPullRequests}
              </dd>
              <dt className="mt-1 text-xs text-muted">Offene PRs</dt>
            </div>
            <div>
              <dd className="font-display text-[28px] leading-none font-bold">
                {project.commits30}
              </dd>
              <dt className="mt-1 text-xs text-muted">Commits · 30 Tage</dt>
            </div>
          </dl>
          <Sparkline
            weekly={project.weekly}
            label={`Commit-Verlauf von ${project.name} über 12 Wochen`}
          />
        </div>
        <div className="flex items-center gap-1.5 text-[13px] text-muted">
          Letzter Commit <LastCommit project={project} now={now} />
        </div>
        <Links project={project} />
      </div>
    </article>
  );
}

function Row({ project, now }: { project: Project; now: string }) {
  return (
    <article className="flex flex-wrap items-center gap-x-7 gap-y-4 border-b border-line py-5">
      <div
        aria-hidden="true"
        className="h-[92px] w-[148px] shrink-0 overflow-hidden rounded-[10px] border border-line"
      >
        <BrowserFrame address="" screenshot={project.screenshot} />
      </div>
      <div className="min-w-0 flex-[1_1_320px]">
        <h4 className="font-display text-xl leading-tight font-semibold">{project.name}</h4>
        <p className="mt-1 text-muted">{project.description}</p>
        <div className="mt-2">
          <Meta project={project} />
        </div>
      </div>
      <dl className="flex gap-7">
        <div className="w-[84px]">
          <dd className="font-display text-xl leading-tight font-semibold">
            {project.openPullRequests}
          </dd>
          <dt className="text-xs text-muted">Offene PRs</dt>
        </div>
        <div className="w-[110px]">
          <dd className="font-display text-xl leading-tight font-semibold">{project.commits30}</dd>
          <dt className="text-xs text-muted">Commits · 30 T.</dt>
        </div>
      </dl>
      <div className="w-[110px] text-[13px] text-muted">
        <LastCommit project={project} now={now} />
      </div>
      <div className="w-[170px]">
        <Links project={project} plain />
      </div>
    </article>
  );
}

export function ProjectsSection({ projects, now }: { projects: Project[]; now: string }) {
  const [view, setView] = useState<View>("cards");
  const [category, setCategory] = useState(ALL);
  const shown = filterByCategory(projects, category);

  return (
    <section id="projekte" aria-labelledby="projekte-titel" className="mt-24 scroll-mt-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <Eyebrow>
            {shown.length} von {projects.length} Repositories
          </Eyebrow>
          <h2
            id="projekte-titel"
            className="font-display text-[clamp(34px,4vw,52px)] leading-none font-bold tracking-[-0.03em]"
          >
            Alle Projekte
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div
            role="group"
            aria-label="Ansicht wählen"
            className="flex rounded-full border border-line bg-card"
          >
            {(["cards", "list"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => setView(option)}
                className={`${pill} border-transparent px-5 font-semibold`}
              >
                {option === "cards" ? "Karten" : "Liste"}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Nach Kategorie filtern" className="flex flex-wrap gap-2">
            {[ALL, ...categories(projects)].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
                className={`${pill} border-line bg-card`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === "cards" ? (
        <div
          data-testid="project-cards"
          className="grid grid-flow-dense grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-6"
        >
          {shown.map((project) => (
            <Card key={project.slug} project={project} now={now} />
          ))}
        </div>
      ) : (
        <div data-testid="project-list">
          {groupByCategory(shown).map((group) => (
            <section key={group.name} className="mb-12">
              <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-3.5">
                <h3 className="font-display text-2xl font-semibold tracking-[-0.01em]">
                  {group.name}
                </h3>
                <span className="font-mono text-xs text-muted">
                  {group.projects.length} {group.projects.length === 1 ? "Projekt" : "Projekte"}
                </span>
              </div>
              {group.projects.map((project) => (
                <Row key={project.slug} project={project} now={now} />
              ))}
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
