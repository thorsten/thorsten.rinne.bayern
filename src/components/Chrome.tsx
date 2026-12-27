import { formatDateTime } from "@/lib/format";

const navLink = "px-3.5 py-3 font-medium text-ink no-underline hover:text-leaf";

export function Header() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex min-h-[72px] max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 sm:px-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 py-3 font-display text-[19px] font-bold text-ink no-underline"
        >
          <span aria-hidden="true" className="size-3.5 rounded-[3px] bg-lime" />
          thorsten.rinne.bayern
        </a>
        <nav aria-label="Hauptnavigation" className="flex flex-wrap items-center gap-1">
          <a href="#projekte" className={navLink}>
            Projekte
          </a>
          <a href="#betrieb" className={navLink}>
            Betrieb
          </a>
          <a href="#aktivitaet" className={navLink}>
            Aktivität
          </a>
          <a
            href="https://github.com/thorsten"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 flex min-h-11 items-center rounded-lg bg-lime px-[18px] font-semibold text-ink no-underline"
          >
            GitHub
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Footer({ generatedAt }: { generatedAt: string }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-4 px-5 py-9 text-sm text-muted sm:px-8">
        <span>
          © {new Date(generatedAt).getUTCFullYear()} Thorsten Rinne · Daten: GitHub API, Stand{" "}
          {formatDateTime(generatedAt)}
        </span>
        <span className="flex flex-wrap gap-5">
          <a href="https://github.com/thorsten" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="https://www.rinne.info" target="_blank" rel="noopener noreferrer">
            rinne.info
          </a>
        </span>
      </div>
    </footer>
  );
}
