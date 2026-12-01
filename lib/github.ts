import { cacheLife } from "next/cache";
import snapshot from "./github-snapshot.json";

export const OWNER = "akallam04";

export const EXCLUDE: string[] = ["akallam04"];

const EXCLUDE_PATTERNS = [/professor\s*dm/i, /professordm/i];

export const MAIN_REPOS = ["shopify-support-agent", "oversold", "shortfall"] as const;

/** Team repos shown on the site but kept out of the repo lists. */
export const EXTERNAL_REPOS = ["ritvikreddygangula/Open-AutoData"] as const;

export type CiState = "passing" | "failing" | "running";

export type RepoStatus = {
  repo: string;
  url: string;
  release: { tag: string; url: string } | null;
  ci: { state: CiState; url: string } | null;
};

/** What the site still reads from GitHub: release and CI chips on the project pages, and push dates for "Updated". */
export type GitHubData = {
  source: "live" | "snapshot";
  updatedAt: string;
  main: Record<string, RepoStatus>;
  pushed: Record<string, string>;
  external: Record<string, string>;
};

type ApiRepo = {
  name: string;
  html_url: string;
  owner: { login: string };
  fork: boolean;
  archived: boolean;
  description: string | null;
  pushed_at: string;
};

type ApiRelease = { tag_name: string; html_url: string };

type ApiRuns = {
  workflow_runs: { status: string; conclusion: string | null; html_url: string }[];
};

function headers(token: string) {
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-site",
    Authorization: `Bearer ${token}`,
  };
}

async function rest<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, { headers: headers(token) });
  if (!response.ok) throw new Error(`GitHub ${response.status} for ${path}`);
  return (await response.json()) as T;
}

async function optionalRest<T>(path: string, token: string): Promise<T | null> {
  const response = await fetch(`https://api.github.com${path}`, { headers: headers(token) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub ${response.status} for ${path}`);
  return (await response.json()) as T;
}

export function isExcluded(repo: Pick<ApiRepo, "name" | "description" | "owner" | "fork" | "archived">) {
  if (repo.owner.login !== OWNER || repo.fork || repo.archived) return true;
  if (EXCLUDE.includes(repo.name)) return true;
  const text = `${repo.name} ${repo.description ?? ""}`;
  return EXCLUDE_PATTERNS.some((pattern) => pattern.test(text));
}

function ciState(runs: ApiRuns | null): RepoStatus["ci"] {
  const run = runs?.workflow_runs?.[0];
  if (!run) return null;
  if (run.status !== "completed") return { state: "running", url: run.html_url };
  if (run.conclusion === "success") return { state: "passing", url: run.html_url };
  if (run.conclusion === "failure" || run.conclusion === "timed_out") {
    return { state: "failing", url: run.html_url };
  }
  return null;
}

async function loadLive(token: string): Promise<GitHubData> {
  const all = await rest<ApiRepo[]>(`/users/${OWNER}/repos?per_page=100&sort=pushed`, token);
  const repos = all.filter((repo) => !isExcluded(repo));

  const main: Record<string, RepoStatus> = {};
  await Promise.all(
    MAIN_REPOS.map(async (name) => {
      const [release, runs] = await Promise.all([
        optionalRest<ApiRelease>(`/repos/${OWNER}/${name}/releases/latest`, token),
        optionalRest<ApiRuns>(`/repos/${OWNER}/${name}/actions/runs?branch=main&per_page=1`, token),
      ]);
      main[name] = {
        repo: name,
        url: `https://github.com/${OWNER}/${name}`,
        release: release ? { tag: release.tag_name, url: release.html_url } : null,
        ci: ciState(runs),
      };
    }),
  );

  const fallback = (snapshot as GitHubData).external ?? {};
  const external: Record<string, string> = {};
  await Promise.all(
    EXTERNAL_REPOS.map(async (full) => {
      const repo = await optionalRest<Pick<ApiRepo, "pushed_at">>(`/repos/${full}`, token).catch(() => null);
      const pushedAt = repo?.pushed_at ?? fallback[full];
      if (pushedAt) external[full] = pushedAt;
    }),
  );

  return {
    source: "live",
    updatedAt: new Date().toISOString(),
    main: Object.fromEntries(MAIN_REPOS.filter((name) => main[name]).map((name) => [name, main[name]])),
    pushed: Object.fromEntries(repos.map((repo) => [repo.name, repo.pushed_at])),
    external,
  };
}

export async function getGitHubData(): Promise<GitHubData> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
  const token = process.env.GITHUB_TOKEN;
  if (!token) return snapshot as GitHubData;
  try {
    return await loadLive(token);
  } catch {
    return snapshot as GitHubData;
  }
}
