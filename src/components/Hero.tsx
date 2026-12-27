import { heatLevels, kpis, sum } from "@/lib/aggregate";
import { formatDateTime, formatNumber } from "@/lib/format";
import type { Portfolio } from "@/lib/types";
import { StatusDot } from "./ui";

// Lime mixed into the dark card: none, 22 %, 45 %, 70 %, 100 %.
const HEAT_COLORS = ["#1d222b", "#37431e", "#627827", "#90b131", "#c8f53c"];

export function Hero({ portfolio }: { portfolio: Portfolio }) {
  const levels = heatLevels(portfolio.heatmap);
  return (
    <section className="flex flex-wrap items-end gap-12 pt-16 pb-14 sm:pt-22">
      <div className="min-w-0 flex-[999_1_560px]">
        <p className="mb-6 font-mono text-[13px] tracking-[0.08em] text-leaf uppercase">
          Thorsten Rinne · Schwabmünchen
        </p>
        <h1 className="font-display text-[clamp(46px,7.2vw,104px)] leading-[0.96] font-bold tracking-[-0.035em]">
          Software, die ich <span className="text-leaf">gebaut</span> habe.
        </h1>
        <p className="mt-7 max-w-[560px] text-[19px] text-muted">
          Open Source, Energie-Software und Web-Apps für meine Stadt. Konzipiert, entschieden und
          verantwortet von mir, umgesetzt mit KI-Agenten.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#projekte"
            className="flex min-h-[52px] items-center rounded-[10px] bg-lime px-6 text-base font-semibold text-ink no-underline"
          >
            Projekte ansehen
          </a>
          <a
            href="https://github.com/thorsten"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] items-center rounded-[10px] border border-line bg-card px-6 text-base font-semibold text-ink no-underline"
          >
            GitHub-Profil
          </a>
        </div>
      </div>

      <div className="min-w-0 flex-[1_1_400px] rounded-[18px] border border-night-line bg-night p-6 text-white">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <span className="font-mono text-xs tracking-[0.08em] text-night-muted uppercase">
            Commits · 26 Wochen
          </span>
          <span className="font-display text-[22px] font-bold">
            {formatNumber(sum(portfolio.heatmap))}
          </span>
        </div>
        <div
          role="img"
          aria-label="Commit-Aktivität der letzten 26 Wochen als Raster"
          className="grid aspect-[26/7] grid-flow-col grid-rows-7 gap-1"
        >
          {levels.map((level, index) => (
            <span
              key={index}
              className="rounded-[3px]"
              style={{ backgroundColor: HEAT_COLORS[level] }}
            />
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-night-line pt-4 text-[13px] text-night-muted">
          <span className="flex items-center gap-2">
            <StatusDot />
            Stand {formatDateTime(portfolio.generatedAt)} · alle 30 Minuten
          </span>
          {portfolio.sample && (
            <span className="rounded-full border border-night-line px-2.5 py-0.5">
              Beispieldaten
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export function Kpis({ portfolio }: { portfolio: Portfolio }) {
  return (
    <section
      aria-label="Kennzahlen"
      className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] border-y border-line"
    >
      {kpis(portfolio).map((kpi) => (
        <div key={kpi.label} className="py-8 pr-6">
          <div className="font-display text-[68px] leading-none font-bold tracking-[-0.03em]">
            {formatNumber(kpi.value)}
          </div>
          <div className="mt-3 font-semibold">{kpi.label}</div>
          <div className="text-[13px] text-muted">{kpi.note}</div>
        </div>
      ))}
    </section>
  );
}
