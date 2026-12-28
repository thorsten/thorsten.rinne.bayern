import { latestReleases } from "@/lib/aggregate";
import { age, relativeTime } from "@/lib/format";
import type { Portfolio } from "@/lib/types";
import { CheckDot, Eyebrow, SectionTitle } from "./ui";

const panel = "min-w-0 flex-[1_1_420px] rounded-[20px] border border-line bg-card p-7";
const row = "flex items-baseline gap-3.5 border-t border-line py-3";
const repo = "w-32 shrink-0 truncate font-mono text-[13px] text-leaf";

export function Activity({ portfolio }: { portfolio: Portfolio }) {
  const { commits, pullRequests, generatedAt } = portfolio;
  const releases = latestReleases(portfolio.projects);
  return (
    <section id="aktivitaet" aria-labelledby="aktivitaet-titel" className="mt-24 scroll-mt-6">
      <Eyebrow>Aus GitHub</Eyebrow>
      <SectionTitle id="aktivitaet-titel">Aktivität</SectionTitle>
      <div className="flex flex-wrap gap-6">
        <div className={panel}>
          <h3 className="mb-3 font-display text-xl font-bold">Letzte Commits</h3>
          {commits.map((commit) => (
            <div key={commit.url + commit.date} className={row}>
              <span className={repo}>{commit.repo}</span>
              <a
                href={commit.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1 text-ink no-underline hover:underline"
              >
                {commit.message}
              </a>
              <span className="shrink-0 text-[13px] whitespace-nowrap text-muted">
                {relativeTime(commit.date, generatedAt)}
              </span>
            </div>
          ))}
        </div>
        <div className={panel}>
          <h3 className="mb-3 font-display text-xl font-bold">Offene Pull Requests</h3>
          {pullRequests.length === 0 && (
            <p className="border-t border-line pt-3 text-muted">Derzeit ist nichts offen.</p>
          )}
          {pullRequests.map((pull) => (
            <div key={pull.url + pull.number} className={row}>
              <CheckDot state={pull.checks} />
              <span className={repo}>{pull.repo}</span>
              <a
                href={pull.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1 text-ink no-underline hover:underline"
              >
                {pull.title}{" "}
                <span className="font-mono text-[13px] text-muted">#{pull.number}</span>
              </a>
              <span className="shrink-0 text-[13px] whitespace-nowrap text-muted">
                {age(pull.createdAt, generatedAt)}
              </span>
            </div>
          ))}
        </div>
        {releases.length > 0 && (
          <div className={panel}>
            <h3 className="mb-3 font-display text-xl font-bold">Neueste Releases</h3>
            {releases.map((release) => (
              <div key={release.url} className={row}>
                <span className={repo}>{release.project}</span>
                <a
                  href={release.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 font-mono text-sm text-ink no-underline hover:underline"
                >
                  {release.tag}
                </a>
                <span className="shrink-0 text-[13px] whitespace-nowrap text-muted">
                  {relativeTime(release.publishedAt, generatedAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
