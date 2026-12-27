import { sitesWithStatus } from "@/lib/aggregate";
import { formatNumber, relativeTime } from "@/lib/format";
import type { Portfolio } from "@/lib/types";
import { Eyebrow, SectionTitle, StatusDot } from "./ui";

const panel = "min-w-0 flex-[1_1_320px] rounded-[20px] border border-line bg-card p-7";
const line = "flex justify-between gap-3 border-t border-line py-3";

export function Operations({ portfolio }: { portfolio: Portfolio }) {
  const { maintenance, languages, projects, generatedAt } = portfolio;
  const sites = sitesWithStatus(projects);
  const reachable = sites.filter((project) => project.status!.ok).length;

  return (
    <section id="betrieb" aria-labelledby="betrieb-titel" className="mt-24 scroll-mt-6">
      <Eyebrow>Alle 30 Minuten geprüft</Eyebrow>
      <SectionTitle id="betrieb-titel">Betrieb und Pflege</SectionTitle>
      <div className="flex flex-wrap gap-6">
        {maintenance && (
          <div className={`${panel} flex flex-col gap-1.5`}>
            <h3 className="mb-3 font-display text-xl font-bold">Wartung</h3>
            <div className="font-display text-[68px] leading-none font-bold tracking-[-0.03em]">
              {formatNumber(maintenance.merged)}
            </div>
            <div className="font-semibold">Dependency-Updates diesen Monat gemergt</div>
            <div className="mt-auto pt-5 text-sm">
              <div className={line}>
                <span className="text-muted">Warten auf Freigabe</span>
                <span className="font-semibold">{maintenance.open}</span>
              </div>
              <div className={line}>
                <span className="text-muted">Zuletzt gemergt</span>
                <span className="font-semibold">
                  {relativeTime(maintenance.lastMergedAt, generatedAt)}
                </span>
              </div>
              <div className={`${line} pb-0`}>
                <span className="text-muted">Unterstützt von</span>
                <a
                  href="https://github.com/thorsten/maintenance-agent"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold"
                >
                  Maintenance Agent
                </a>
              </div>
            </div>
          </div>
        )}

        {sites.length > 0 && (
          <div className={panel}>
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h3 className="font-display text-xl font-bold">Betriebsstatus</h3>
              <span className="text-[13px] text-muted">
                {reachable} von {sites.length} erreichbar
              </span>
            </div>
            {sites.map((project) => (
              <div
                key={project.slug}
                className="flex items-center gap-2.5 border-t border-line py-3"
              >
                <StatusDot ok={project.status!.ok} />
                <a
                  href={`https://${project.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate text-ink"
                >
                  {project.website}
                </a>
                <span className="font-mono text-[13px] text-muted">
                  {project.status!.ok ? `${project.status!.ms} ms` : "keine Antwort"}
                </span>
              </div>
            ))}
          </div>
        )}

        {languages.length > 0 && (
          <div className={panel}>
            <h3 className="mb-5 font-display text-xl font-bold">Sprachen über alle Projekte</h3>
            <div
              role="img"
              aria-label="Anteile der Programmiersprachen als Balken"
              className="flex h-3.5 gap-0.5 overflow-hidden rounded-full"
            >
              {languages.map((language) => (
                <span
                  key={language.name}
                  style={{ width: `${language.share}%`, backgroundColor: language.color }}
                />
              ))}
            </div>
            <div className="mt-4">
              {languages.map((language) => (
                <div
                  key={language.name}
                  className="flex items-center gap-2.5 border-t border-line py-2.5"
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: language.color }}
                  />
                  <span className="flex-1">{language.name}</span>
                  <span className="font-mono text-[13px] text-muted">{language.share} %</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
