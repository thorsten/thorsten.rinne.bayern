import type { CheckState, LanguageShare, Portfolio, Project, Release } from "./types.ts";

export const ALL = "Alle";

export function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** Maps daily commit counts to five intensity levels (0 = none, 4 = busiest). */
export function heatLevels(days: number[]): number[] {
  const max = Math.max(0, ...days);
  if (max === 0) return days.map(() => 0);
  return days.map((count) => (count === 0 ? 0 : Math.min(4, Math.ceil((count / max) * 4))));
}

/** Scales weekly commit counts to bar heights in pixels (at least 2 px). */
export function barHeights(weekly: number[], maxHeight: number): number[] {
  const max = Math.max(1, ...weekly);
  return weekly.map((count) => Math.max(2, Math.round((count / max) * maxHeight)));
}

export function featuredProject(projects: Project[]): Project | null {
  return projects.find((project) => project.featured) ?? null;
}

export function gridProjects(projects: Project[]): Project[] {
  return projects.filter((project) => !project.featured);
}

/** Categories in the order they first appear. */
export function categories(projects: Project[]): string[] {
  return [...new Set(projects.map((project) => project.category))];
}

export function filterByCategory(projects: Project[], category: string): Project[] {
  return category === ALL ? projects : projects.filter((project) => project.category === category);
}

export function groupByCategory(projects: Project[]): { name: string; projects: Project[] }[] {
  return categories(projects).map((name) => ({
    name,
    projects: projects.filter((project) => project.category === name),
  }));
}

export interface Kpi {
  label: string;
  value: number;
  note: string;
}

export function kpis(portfolio: Portfolio): Kpi[] {
  const { projects } = portfolio;
  return [
    { label: "Projekte", value: projects.length, note: "handverlesen aus meinen Repositories" },
    {
      label: "Offene Pull Requests",
      value: sum(projects.map((project) => project.openPullRequests)),
      note: "über alle Projekte",
    },
    {
      label: "Commits",
      value: sum(projects.map((project) => project.commits30)),
      note: "in den letzten 30 Tagen",
    },
  ];
}

/** Turns byte counts per language into rounded percentages; small ones become "Weitere". */
export function languageShares(
  bytes: Record<string, { size: number; color: string }>,
  limit = 5,
): LanguageShare[] {
  const total = sum(Object.values(bytes).map((entry) => entry.size));
  if (total === 0) return [];
  const sorted = Object.entries(bytes).sort((a, b) => b[1].size - a[1].size);
  const top = sorted.slice(0, limit).map(([name, entry]) => ({
    name,
    color: entry.color,
    share: Math.round((entry.size / total) * 100),
  }));
  const rest = sum(sorted.slice(limit).map(([, entry]) => entry.size));
  if (rest > 0)
    top.push({ name: "Weitere", color: "#9AA3B2", share: Math.round((rest / total) * 100) });
  return top.filter((entry) => entry.share > 0);
}

export function sitesWithStatus(projects: Project[]): Project[] {
  return projects.filter((project) => project.website && project.status);
}

/** Maps GitHub's statusCheckRollup state to the three states the site shows. */
export function checkState(state: string | null | undefined): CheckState | null {
  if (state === "SUCCESS") return "success";
  if (state === "FAILURE" || state === "ERROR") return "failure";
  if (state === "PENDING" || state === "EXPECTED") return "pending";
  return null;
}

/** The newest release of each project, newest first. */
export function latestReleases(projects: Project[], limit = 5): (Release & { project: string })[] {
  return projects
    .flatMap((project) => (project.release ? [{ ...project.release, project: project.name }] : []))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}
