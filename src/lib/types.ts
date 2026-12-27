export interface EcosystemLink {
  label: string;
  repo: string;
}

export interface LiveConfig {
  label: string;
  url: string;
  path: string;
  unit?: string;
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

export interface PullRequest {
  repo: string;
  title: string;
  number: number;
  url: string;
  createdAt: string;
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
