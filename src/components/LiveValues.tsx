import type { Project } from "@/lib/types";
import { Eyebrow, SectionTitle, StatusDot } from "./ui";

/** Values read from the projects themselves; hidden while no project provides one. */
export function LiveValues({ projects, stand }: { projects: Project[]; stand: string }) {
  const live = projects.filter((project) => project.live);
  if (live.length === 0) return null;
  return (
    <section aria-labelledby="live" className="mt-24">
      <Eyebrow>Live aus den Projekten</Eyebrow>
      <SectionTitle id="live">Schwabmünchen, gerade jetzt</SectionTitle>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
        {live.map((project) => (
          <a
            key={project.slug}
            href={project.website ? `https://${project.website}` : project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col gap-3 rounded-[20px] border border-line bg-card p-6 text-ink no-underline transition-colors hover:border-leaf"
          >
            <span className="font-mono text-xs tracking-[0.08em] text-muted uppercase">
              {project.name}
            </span>
            <span className="font-display text-[56px] leading-none font-bold tracking-[-0.03em]">
              {project.live!.value}
              {project.live!.unit && (
                <span className="text-xl font-semibold tracking-normal text-muted">
                  {" "}
                  {project.live!.unit}
                </span>
              )}
            </span>
            <span className="font-semibold">{project.live!.label}</span>
            <span className="mt-auto flex items-center gap-2 border-t border-line pt-3 text-[13px] text-muted">
              <StatusDot />
              Stand {stand}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
