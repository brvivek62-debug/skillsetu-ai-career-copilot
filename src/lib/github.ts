// GitHub public API (no token). Server only — used by src/app/api/verify-github/route.ts.
import { AIError } from "./ai";
import type { GithubRepoInfo } from "./types";

const API = "https://api.github.com";
const TIMEOUT_MS = 8_000;
const README_CHARS = 4_000;
const MAX_FILES = 60;

const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;

/**
 * Accepts "https://github.com/owner/repo", "github.com/owner/repo/tree/main/src", "git@github.com:owner/repo.git"
 * or "owner/repo". Only github.com is allowed. Returns null if it isn't a repo URL.
 */
export function parseRepoUrl(input: string): { owner: string; repo: string } | null {
  let s = input.trim();
  const ssh = s.match(/^git@github\.com:(.+)$/i);
  if (ssh) s = ssh[1];
  else if (/^(https?:\/\/)?(www\.)?github\.com\//i.test(s)) {
    try {
      const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
      if (!/^(www\.)?github\.com$/i.test(u.hostname)) return null;
      s = u.pathname;
    } catch {
      return null;
    }
  } else if (/^[a-z]+:\/\//i.test(s) || s.split("/")[0].includes(".")) {
    return null; // some other host
  }
  const [owner, rawRepo] = s.replace(/^\/+/, "").split(/[/?#]/);
  const repo = rawRepo?.replace(/\.git$/i, "");
  if (!owner || !repo || !OWNER_RE.test(owner) || !REPO_RE.test(repo) || repo === "." || repo === "..") return null;
  return { owner, repo };
}

type GhResponse = { status: number; ok: boolean; res: Response };

async function gh(path: string, accept = "application/vnd.github+json"): Promise<GhResponse> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      headers: { Accept: accept, "User-Agent": "SkillSetu-App", "X-GitHub-Api-Version": "2022-11-28" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    throw new AIError("Couldn't reach GitHub right now. Please retry in a moment.", 502);
  }
  if ((res.status === 403 || res.status === 429) && res.headers.get("x-ratelimit-remaining") === "0") {
    throw new AIError("GitHub's hourly limit for public lookups was reached. Please try again later.", 429);
  }
  return { status: res.status, ok: res.ok, res };
}

export type RepoSnapshot = {
  info: GithubRepoInfo;
  readme: string; // first 4,000 chars ("" if none)
  files: string[]; // top-level entries, directories end with "/"
};

export async function fetchRepoSnapshot(owner: string, repo: string): Promise<RepoSnapshot> {
  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const meta = await gh(base);
  if (meta.status === 404 || meta.status === 451) {
    throw new AIError(`We couldn't find github.com/${owner}/${repo}. Check the URL and make sure the repo is public.`, 404);
  }
  if (!meta.ok) throw new AIError(`GitHub returned an error (${meta.status}). Please retry.`, 502);
  const m = (await meta.res.json()) as {
    full_name: string;
    html_url: string;
    description: string | null;
    stargazers_count: number;
    fork: boolean;
    pushed_at: string | null;
  };

  const [langs, readme, contents] = await Promise.all([
    gh(`${base}/languages`),
    gh(`${base}/readme`, "application/vnd.github.raw+json"),
    gh(`${base}/contents`),
  ]);

  const langBytes = langs.ok ? ((await langs.res.json()) as Record<string, number>) : {};
  const totalBytes = Object.values(langBytes).reduce((s, n) => s + n, 0);
  const languages = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, bytes]) => ({ name, percent: totalBytes ? Math.round((bytes / totalBytes) * 1000) / 10 : 0 }));

  const readmeText = readme.ok ? (await readme.res.text()).slice(0, README_CHARS) : "";

  // An empty repo answers /contents with 404 "This repository is empty." (or 409 on some API versions).
  let files: string[] = [];
  if (contents.ok) {
    const list = (await contents.res.json()) as { name: string; type: string }[];
    files = Array.isArray(list)
      ? list.slice(0, MAX_FILES).map((f) => (f.type === "dir" ? `${f.name}/` : f.name))
      : [];
  }
  const isEmpty = files.length === 0 && totalBytes === 0;

  return {
    info: {
      fullName: m.full_name,
      url: m.html_url,
      description: m.description,
      languages,
      stars: m.stargazers_count,
      isFork: m.fork,
      isEmpty,
      pushedAt: m.pushed_at,
    },
    readme: readmeText,
    files,
  };
}
