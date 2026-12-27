const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "vor 2 Std.", "gestern", "vor 3 Wochen": relative to `now`, in German. */
export function relativeTime(iso: string | null, now: string | Date): string {
  if (!iso) return "–";
  const diff = new Date(now).getTime() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return "–";
  if (diff < HOUR) return `vor ${Math.max(1, Math.round(diff / MINUTE))} Min.`;
  if (diff < DAY) return `vor ${Math.round(diff / HOUR)} Std.`;
  const days = Math.floor(diff / DAY);
  if (days === 1) return "gestern";
  if (days < 14) return `vor ${days} Tagen`;
  if (days < 60) return `vor ${Math.round(days / 7)} Wochen`;
  if (days < 365) return `vor ${Math.round(days / 30)} Monaten`;
  const years = Math.round(days / 365);
  return years === 1 ? "vor 1 Jahr" : `vor ${years} Jahren`;
}

/** Age of an open pull request: "1 Tag", "3 Tage". */
export function age(iso: string, now: string | Date): string {
  const days = Math.max(0, Math.floor((new Date(now).getTime() - new Date(iso).getTime()) / DAY));
  if (days === 0) return "heute";
  return days === 1 ? "1 Tag" : `${days} Tage`;
}

const numberFormat = new Intl.NumberFormat("de-DE");

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

const dateTimeFormat = new Intl.DateTimeFormat("de-DE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Berlin",
});

export function formatDateTime(iso: string): string {
  return `${dateTimeFormat.format(new Date(iso))} Uhr`;
}

/** Prefixes a path in /public with the base path of the deployment. */
export function asset(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
