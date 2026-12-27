import { asset } from "@/lib/format";
import { barHeights } from "@/lib/aggregate";
import type { ReactNode } from "react";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2.5 font-mono text-xs tracking-[0.08em] text-leaf uppercase">{children}</p>
  );
}

export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="mb-8 font-display text-[clamp(34px,4vw,52px)] leading-none font-bold tracking-[-0.03em]"
    >
      {children}
    </h2>
  );
}

export function StatusDot({ ok = true }: { ok?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-2 shrink-0 rounded-full ${ok ? "bg-ok" : "bg-red-600"}`}
    />
  );
}

export function LanguageDot({ color }: { color: string | null }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-2.5 rounded-full"
      style={{ backgroundColor: color ?? "#9aa3b2" }}
    />
  );
}

/** Commits per week as a row of bars. */
export function Sparkline({ weekly, label }: { weekly: number[]; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex h-10 items-end gap-[3px]">
      {barHeights(weekly, 40).map((height, index) => (
        <span key={index} className="w-1.5 rounded-sm bg-leaf" style={{ height }} />
      ))}
    </div>
  );
}

/** A browser window holding the project's screenshot, or a neutral placeholder. */
export function BrowserFrame({
  address,
  screenshot,
  large = false,
}: {
  address: string;
  screenshot: string | null;
  large?: boolean;
}) {
  const dot = large ? "size-2.5" : "size-[7px]";
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-t-[10px] bg-card shadow-[0_18px_40px_rgba(14,17,22,0.18)]">
      <div
        className={`flex items-center gap-1.5 border-b border-skel ${large ? "px-4 py-3.5" : "px-3 py-2"}`}
      >
        <span className={`${dot} rounded-full bg-skel`} />
        <span className={`${dot} rounded-full bg-skel`} />
        <span className={`${dot} rounded-full bg-skel`} />
        <span className="ml-2 truncate font-mono text-[11px] text-muted">{address}</span>
      </div>
      {screenshot ? (
        <img
          src={asset(screenshot)}
          alt=""
          width={1200}
          height={750}
          loading="lazy"
          decoding="async"
          className="min-h-0 w-full flex-1 object-cover object-top"
        />
      ) : (
        <div className={`grid flex-1 grid-cols-[1fr_2.4fr] ${large ? "gap-5 p-6" : "gap-3 p-3.5"}`}>
          <div className="rounded-md bg-skel" />
          <div className="flex flex-col gap-2">
            <div className="h-3 w-[55%] rounded bg-skel" />
            <div className="flex-1 rounded-md bg-skel" />
          </div>
        </div>
      )}
    </div>
  );
}
