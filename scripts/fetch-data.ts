// Reads projects.yml, asks the GitHub GraphQL API about every repository and
// writes the snapshot the site is built from (src/data/portfolio.json).
//
// Needs GITHUB_TOKEN (or GH_TOKEN). Without a token the committed example
// data stays in place, so a local build still works.

import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { parse } from "yaml";
import { checkState, languageShares } from "../src/lib/aggregate.ts";
import { pickLiveValue } from "../src/lib/live.ts";
import type {
  Commit,
  LiveValue,
  Maintenance,
  Portfolio,
  Project,
  ProjectConfig,
  PullRequest,
  Release,
  SiteStatus,
} from "../src/lib/types.ts";

const ROOT = new URL("../", import.meta.url);
const OUTPUT = new URL("src/data/portfolio.json", ROOT);
const DAY = 86_400_000;
const HEATMAP_DAYS = 182;
const SPARK_WEEKS = 12;
const MAX_HISTORY_PAGES = 30;

const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;

interface GraphQLResponse<T> {
  data?: T;
  errors?: { type?: string; message: string }[];
}

async function graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      "user-agent": "thorsten.rinne.bayern",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error(`GitHub API: HTTP ${response.status}`);
  const body = (await response.json()) as GraphQLResponse<T>;
  if (!body.data) throw new Error(body.errors?.map((error) => error.message).join("; "));
  return body.data;
}

const REPOSITORY_QUERY = `
  query Repository($owner: String!, $name: String!, $since30: GitTimestamp!) {
    repository(owner: $owner, name: $name) {
      nameWithOwner
      name
      description
      url
      homepageUrl
      isPrivate
      forkCount
      latestRelease { tagName url publishedAt }
      refs(refPrefix: "refs/tags/", first: 1, orderBy: { field: TAG_COMMIT_DATE, direction: DESC }) {
        nodes {
          name
          target {
            ... on Commit { committedDate }
            ... on Tag { tagger { date } target { ... on Commit { committedDate } } }
          }
        }
      }
      licenseInfo { spdxId }
      primaryLanguage { name color }
      languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
        edges { size node { name color } }
      }
      pullRequests(states: OPEN, first: 5, orderBy: { field: CREATED_AT, direction: DESC }) {
        totalCount
        nodes {
          title number url createdAt
          commits(last: 1) { nodes { commit { statusCheckRollup { state } } } }
        }
      }
      defaultBranchRef {
        target {
          ... on Commit {
            statusCheckRollup { state }
            recent: history(first: 5) { nodes { messageHeadline committedDate url } }
            month: history(since: $since30) { totalCount }
          }
        }
      }
    }
  }`;

const HISTORY_QUERY = `
  query History($owner: String!, $name: String!, $since: GitTimestamp!, $after: String) {
    repository(owner: $owner, name: $name) {
      defaultBranchRef {
        target {
          ... on Commit {
            history(since: $since, first: 100, after: $after) {
              pageInfo { hasNextPage endCursor }
              nodes { committedDate }
            }
          }
        }
      }
    }
  }`;

const SEARCH_QUERY = `
  query Maintenance($merged: String!, $open: String!) {
    merged: search(query: $merged, type: ISSUE, first: 1) {
      issueCount
      nodes { ... on PullRequest { mergedAt } }
    }
    open: search(query: $open, type: ISSUE, first: 1) { issueCount }
  }`;

interface RepositoryData {
  repository: {
    nameWithOwner: string;
    name: string;
    description: string | null;
    url: string;
    homepageUrl: string | null;
    isPrivate: boolean;
    forkCount: number;
    latestRelease: LatestRelease | null;
    refs: { nodes: LatestTag[] } | null;
    licenseInfo: { spdxId: string | null } | null;
    primaryLanguage: { name: string; color: string | null } | null;
    languages: { edges: { size: number; node: { name: string; color: string | null } }[] };
    pullRequests: {
      totalCount: number;
      nodes: {
        title: string;
        number: number;
        url: string;
        createdAt: string;
        commits: { nodes: { commit: { statusCheckRollup: { state: string } | null } }[] };
      }[];
    };
    defaultBranchRef: {
      target: {
        statusCheckRollup?: { state: string } | null;
        recent?: { nodes: { messageHeadline: string; committedDate: string; url: string }[] };
        month?: { totalCount: number };
      } | null;
    } | null;
  } | null;
}

interface HistoryData {
  repository: {
    defaultBranchRef: {
      target: {
        history?: {
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
          nodes: { committedDate: string }[];
        };
      } | null;
    } | null;
  } | null;
}

interface SearchData {
  merged: { issueCount: number; nodes: { mergedAt?: string }[] };
  open: { issueCount: number };
}

interface LatestRelease {
  tagName: string;
  url: string;
  publishedAt: string | null;
}

interface LatestTag {
  name: string;
  target: {
    committedDate?: string;
    tagger?: { date: string | null } | null;
    target?: { committedDate?: string };
  };
}

// Drafts have no publishedAt and are not shown. Repositories that only push
// tags without GitHub releases fall back to their newest tag.
function release(
  latest: LatestRelease | null,
  tag: LatestTag | undefined,
  repoUrl: string,
): Release | null {
  if (latest?.publishedAt) {
    return { tag: latest.tagName, url: latest.url, publishedAt: latest.publishedAt };
  }
  if (!tag) return null;
  const date =
    tag.target.tagger?.date ?? tag.target.committedDate ?? tag.target.target?.committedDate;
  if (!date) return null;
  return {
    tag: tag.name,
    url: `${repoUrl}/releases/tag/${encodeURIComponent(tag.name)}`,
    publishedAt: new Date(date).toISOString(),
  };
}

function slugify(repo: string): string {
  return repo
    .split("/")[1]!
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

async function commitDates(owner: string, name: string, since: string): Promise<string[]> {
  const dates: string[] = [];
  let after: string | null = null;
  for (let page = 0; page < MAX_HISTORY_PAGES; page++) {
    const data: HistoryData = await graphql<HistoryData>(HISTORY_QUERY, {
      owner,
      name,
      since,
      after,
    });
    const history = data.repository?.defaultBranchRef?.target?.history;
    if (!history) break;
    dates.push(...history.nodes.map((node) => node.committedDate));
    if (!history.pageInfo.hasNextPage) break;
    after = history.pageInfo.endCursor;
  }
  return dates;
}

const STATUS_ATTEMPTS = 3;
const STATUS_TIMEOUT = 15_000;
const LATE_RETRY_DELAY = 60_000;
// The server answered but refuses automated clients (bot protection, rate
// limit). The site itself is up, so it counts as reachable.
const REFUSED_BUT_UP = new Set([401, 403, 429]);

async function siteStatus(website: string): Promise<SiteStatus> {
  let reason = "";
  for (let attempt = 1; attempt <= STATUS_ATTEMPTS; attempt++) {
    const started = performance.now();
    try {
      const response = await fetch(`https://${website}`, {
        redirect: "follow",
        signal: AbortSignal.timeout(STATUS_TIMEOUT),
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; thorsten.rinne.bayern status check)",
          accept: "text/html,application/xhtml+xml,*/*;q=0.8",
        },
      });
      const ms = Math.round(performance.now() - started);
      // Release the connection; an unread body keeps the socket busy.
      await response.body?.cancel().catch(() => {});
      if (response.ok || REFUSED_BUT_UP.has(response.status)) {
        if (!response.ok) console.warn(`${website}: HTTP ${response.status}, gilt als erreichbar`);
        return { ok: true, ms };
      }
      reason = `HTTP ${response.status}`;
      if (response.status < 500) break;
    } catch (error) {
      const cause = (error as Error & { cause?: Error }).cause;
      reason = cause?.message ?? (error as Error).message;
    }
    if (attempt < STATUS_ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
  console.warn(`${website}: nicht erreichbar (${reason})`);
  return { ok: false, ms: null };
}

async function liveValue(config: NonNullable<ProjectConfig["live"]>): Promise<LiveValue | null> {
  try {
    const response = await fetch(config.url, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) return null;
    return pickLiveValue(await response.json(), config);
  } catch {
    return null;
  }
}

// A picture committed to public/project-images/ wins over the generated
// website screenshot, so projects without a public site can show one too.
function screenshotFor(slug: string): string | null {
  for (const folder of ["project-images", "screenshots"]) {
    const file = `${folder}/${slug}.jpg`;
    if (existsSync(new URL(`public/${file}`, ROOT))) return `/${file}`;
  }
  return null;
}

async function maintenance(repos: string[], now: Date): Promise<Maintenance | null> {
  const scope = repos.map((repo) => `repo:${repo}`).join(" ");
  const monthStart = `${now.toISOString().slice(0, 7)}-01`;
  let merged = 0;
  let open = 0;
  let lastMergedAt: string | null = null;
  try {
    for (const bot of ["app/dependabot", "app/renovate"]) {
      const data = await graphql<SearchData>(SEARCH_QUERY, {
        merged: `${scope} is:pr is:merged author:${bot} merged:>=${monthStart} sort:updated-desc`,
        open: `${scope} is:pr is:open author:${bot}`,
      });
      merged += data.merged.issueCount;
      open += data.open.issueCount;
      const mergedAt = data.merged.nodes[0]?.mergedAt ?? null;
      if (mergedAt && (!lastMergedAt || mergedAt > lastMergedAt)) lastMergedAt = mergedAt;
    }
    return { merged, open, lastMergedAt };
  } catch (error) {
    console.warn(`Wartungs-Status nicht ermittelt: ${(error as Error).message}`);
    return null;
  }
}

async function main(): Promise<void> {
  if (!token) {
    console.warn("Kein GITHUB_TOKEN gesetzt: Die Beispieldaten bleiben unverändert.");
    return;
  }

  const config = parse(await readFile(new URL("projects.yml", ROOT), "utf8")) as {
    projects: ProjectConfig[];
  };
  const now = new Date();
  const since30 = new Date(now.getTime() - 30 * DAY).toISOString();
  const sinceHeatmap = new Date(now.getTime() - HEATMAP_DAYS * DAY).toISOString();

  const projects: Project[] = [];
  const commits: Commit[] = [];
  const pullRequests: PullRequest[] = [];
  const heatmap = Array.from({ length: HEATMAP_DAYS }, () => 0);
  const languageBytes: Record<string, { size: number; color: string }> = {};

  for (const entry of config.projects) {
    const [owner, name] = entry.repo.split("/") as [string, string];
    let data: RepositoryData;
    try {
      data = await graphql<RepositoryData>(REPOSITORY_QUERY, { owner, name, since30 });
    } catch (error) {
      console.warn(`${entry.repo}: übersprungen (${(error as Error).message})`);
      continue;
    }
    const repository = data.repository;
    if (!repository || repository.isPrivate) {
      console.warn(`${entry.repo}: übersprungen (nicht gefunden oder privat)`);
      continue;
    }

    const target = repository.defaultBranchRef?.target;
    const dates = await commitDates(owner, name, sinceHeatmap);
    const weekly = Array.from({ length: SPARK_WEEKS }, () => 0);
    for (const date of dates) {
      const daysAgo = Math.floor((now.getTime() - new Date(date).getTime()) / DAY);
      if (daysAgo < 0 || daysAgo >= HEATMAP_DAYS) continue;
      heatmap[HEATMAP_DAYS - 1 - daysAgo]! += 1;
      const weeksAgo = Math.floor(daysAgo / 7);
      if (weeksAgo < SPARK_WEEKS) weekly[SPARK_WEEKS - 1 - weeksAgo]! += 1;
    }

    for (const edge of repository.languages.edges) {
      const known = languageBytes[edge.node.name];
      languageBytes[edge.node.name] = {
        size: (known?.size ?? 0) + edge.size,
        color: edge.node.color ?? "#9AA3B2",
      };
    }

    const slug = slugify(entry.repo);
    const website =
      entry.website ?? (repository.homepageUrl ? stripProtocol(repository.homepageUrl) : null);
    const title = entry.title ?? repository.name;

    for (const commit of target?.recent?.nodes ?? []) {
      commits.push({
        repo: repository.name,
        message: commit.messageHeadline,
        date: commit.committedDate,
        url: commit.url,
      });
    }
    for (const pull of repository.pullRequests.nodes) {
      const { commits: head, ...rest } = pull;
      pullRequests.push({
        repo: repository.name,
        ...rest,
        checks: checkState(head.nodes[0]?.commit.statusCheckRollup?.state),
      });
    }

    projects.push({
      slug,
      repo: repository.nameWithOwner,
      name: title,
      category: entry.category,
      description: entry.description ?? repository.description ?? "",
      url: repository.url,
      website,
      license: repository.licenseInfo?.spdxId ?? null,
      language: repository.primaryLanguage?.name ?? null,
      languageColor: repository.primaryLanguage?.color ?? null,
      forks: repository.forkCount,
      openPullRequests: repository.pullRequests.totalCount,
      commits30: target?.month?.totalCount ?? 0,
      lastCommit: target?.recent?.nodes[0]?.committedDate ?? null,
      checks: checkState(target?.statusCheckRollup?.state),
      release: release(repository.latestRelease, repository.refs?.nodes[0], repository.url),
      weekly,
      screenshot: screenshotFor(slug),
      status: website ? await siteStatus(website) : null,
      featured: entry.featured ?? false,
      wide: entry.wide ?? false,
      ecosystem: entry.ecosystem ?? [],
      live: entry.live ? await liveValue(entry.live) : null,
    });
    console.log(`${entry.repo}: ok`);
  }

  if (projects.length === 0) throw new Error("Kein einziges Repository konnte gelesen werden.");

  // Shared hosters block an IP for a while after a burst of connections
  // (screenshots plus status checks). Give failed sites one late second try.
  const failed = projects.filter((project) => project.website && project.status?.ok === false);
  if (failed.length > 0) {
    console.log(`${failed.length} Website(s) nicht erreichbar, neuer Versuch in 60 s.`);
    await new Promise((resolve) => setTimeout(resolve, LATE_RETRY_DELAY));
    for (const project of failed) project.status = await siteStatus(project.website!);
  }

  const portfolio: Portfolio = {
    sample: false,
    generatedAt: now.toISOString(),
    projects,
    heatmap,
    commits: commits.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    pullRequests: pullRequests.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    maintenance: await maintenance(
      projects.map((project) => project.repo),
      now,
    ),
    languages: languageShares(languageBytes),
  };

  await writeFile(OUTPUT, `${JSON.stringify(portfolio, null, 2)}\n`);
  console.log(`${projects.length} Projekte geschrieben.`);
}

await main();
