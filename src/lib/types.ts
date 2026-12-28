export interface EcosystemLink {
  label: string;
  repo: string;
}

export interface LiveConfig {
  label: string;
  url: string;
  /** Dot path into the JSON response. */
  path: string;
  unit?: string;
  /** Multiplier for numbers, e.g. 0.001 to turn kWh into MWh. */
  scale?: number;
  /** Decimal places for numbers (default 0). */
  digits?: number;
  /** Show the number of entries of the array at `path`. */
  count?: boolean;
}

/** One entry of projects.yml. */
export interface ProjectConfig {
  repo: string;
  category: string;
  title?: string;
  description?: string;
  website?: string;
  featured?: boolean;
  wide?: boolean;
  ecosystem?: EcosystemLink[];
  live?: LiveConfig;
}

export interface SiteStatus {
  ok: boolean;
  ms: number | null;
}

export interface LiveValue {
  label: string;
  value: string;
  unit: string;
}

export interface Release {
  tag: string;
  url: string;
  publishedAt: string;
}

export interface Project {
  slug: string;
  repo: string;
  name: string;
  category: string;
  description: string;
  url: string;
  website: string | null;
  license: string | null;
  language: string | null;
  languageColor: string | null;
  forks: number;
  openPullRequests: number;
  commits30: number;
  lastCommit: string | null;
  /** Combined checks of the latest commit on the default branch; null without checks. */
  checks: CheckState | null;
  /** Latest published release; null when the repository has none. */
  release: Release | null;
  /** Commits per week for the last 12 weeks, oldest first. */
  weekly: number[];
  screenshot: string | null;
  status: SiteStatus | null;
  featured: boolean;
  wide: boolean;
  ecosystem: EcosystemLink[];
  live: LiveValue | null;
}

export interface Commit {
  repo: string;
  message: string;
  date: string;
  url: string;
}

/** Combined result of the checks on a pull request's latest commit. */
export type CheckState = "success" | "failure" | "pending";

export interface PullRequest {
  repo: string;
  title: string;
  number: number;
  url: string;
  createdAt: string;
  /** null when the pull request has no checks. */
  checks?: CheckState | null;
}

export interface Maintenance {
  /** Dependency updates merged in the current month. */
  merged: number;
  /** Dependency updates still waiting for a decision. */
  open: number;
  lastMergedAt: string | null;
}

export interface LanguageShare {
  name: string;
  color: string;
  /** Percentage, 0 to 100. */
  share: number;
}

export interface Portfolio {
  /** true while the file holds example data instead of a real GitHub snapshot. */
  sample: boolean;
  generatedAt: string;
  projects: Project[];
  /** Commits per day over the last 26 weeks, oldest first (182 values). */
  heatmap: number[];
  commits: Commit[];
  pullRequests: PullRequest[];
  maintenance: Maintenance | null;
  languages: LanguageShare[];
}
