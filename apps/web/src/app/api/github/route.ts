import { NextResponse } from "next/server";

export const revalidate = 3600;

const GITHUB_USERNAME = "knight-456";
const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;

export type TContributionDay = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

export type TGitHubRepo = {
  name: string;
  description: string;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
};

type RawGitHubRepo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

function parseContributionsHtml(html: string): {
  days: TContributionDay[];
  totalContributions: number;
} {
  // Map tooltip id -> parsed count
  const tooltipCounts = new Map<string, number>();
  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/gi;
  let tipMatch: RegExpExecArray | null;
  while ((tipMatch = tipRegex.exec(html)) !== null) {
    const id = tipMatch[1];
    const text = tipMatch[2].trim();
    const numMatch = text.match(/^(\d+)\s+contribution/i);
    tooltipCounts.set(id, numMatch ? Number(numMatch[1]) : 0);
  }

  const days: TContributionDay[] = [];
  const tdRegex = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/gi;
  let tdMatch: RegExpExecArray | null;

  while ((tdMatch = tdRegex.exec(html)) !== null) {
    const tag = tdMatch[0];
    const date = tdMatch[1];
    const idMatch = tag.match(/\bid="([^"]+)"/i);
    const levelMatch = tag.match(/data-level="([0-4])"/i);

    const level = (levelMatch ? Number(levelMatch[1]) : 0) as 0 | 1 | 2 | 3 | 4;
    const count = idMatch ? tooltipCounts.get(idMatch[1]) ?? 0 : 0;

    days.push({ date, count, level });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));

  const headerTotalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const summed = days.reduce((acc, d) => acc + d.count, 0);
  const totalContributions = headerTotalMatch
    ? Number(headerTotalMatch[1].replace(/,/g, "")) || summed
    : summed;

  return { days, totalContributions };
}

async function fetchWithTimeout(
  url: string,
  headers: Record<string, string>,
  bypassCache: boolean,
  timeoutMs = 7500
): Promise<Response | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers,
      signal: controller.signal,
      ...(bypassCache ? { cache: "no-store" as const } : { next: { revalidate: 3600 } }),
    });
    clearTimeout(timeout);
    return res.ok ? res : null;
  } catch {
    clearTimeout(timeout);
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bypassCache = searchParams.get("fresh") === "1";

  const [contribRes, userRes, reposRes] = await Promise.all([
    fetchWithTimeout(
      `https://github.com/users/${GITHUB_USERNAME}/contributions`,
      {
        Accept: "text/html",
        "User-Agent": "PortfolioGitHubSync/1.0",
      },
      bypassCache
    ),
    fetchWithTimeout(
      `https://api.github.com/users/${GITHUB_USERNAME}`,
      {
        Accept: "application/vnd.github+json",
        "User-Agent": "PortfolioGitHubSync/1.0",
      },
      bypassCache
    ),
    fetchWithTimeout(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=10&type=owner`,
      {
        Accept: "application/vnd.github+json",
        "User-Agent": "PortfolioGitHubSync/1.0",
      },
      bypassCache
    ),
  ]);

  let days: TContributionDay[] = [];
  let totalContributions = 0;

  if (contribRes) {
    const html = await contribRes.text();
    const parsed = parseContributionsHtml(html);
    days = parsed.days;
    totalContributions = parsed.totalContributions;
  }

  let profile = {
    login: GITHUB_USERNAME,
    publicRepos: 0,
    followers: 0,
    profileUrl: GITHUB_PROFILE_URL,
  };

  if (userRes) {
    const u = (await userRes.json()) as {
      login?: string;
      public_repos?: number;
      followers?: number;
      html_url?: string;
    };
    profile = {
      login: u.login || GITHUB_USERNAME,
      publicRepos: typeof u.public_repos === "number" ? u.public_repos : 0,
      followers: typeof u.followers === "number" ? u.followers : 0,
      profileUrl: u.html_url || GITHUB_PROFILE_URL,
    };
  }

  let repos: TGitHubRepo[] = [];
  if (reposRes) {
    const raw = (await reposRes.json()) as RawGitHubRepo[];
    if (Array.isArray(raw)) {
      repos = raw
        .filter((r) => !r.fork && !r.archived)
        .slice(0, 4)
        .map((r) => ({
          name: r.name,
          description: r.description?.trim() || "",
          url: r.html_url,
          language: r.language,
          stars: r.stargazers_count,
          forks: r.forks_count,
          updatedAt: r.pushed_at,
        }));
    }
  }

  const success = days.length > 0 || repos.length > 0 || profile.publicRepos > 0;

  return NextResponse.json(
    {
      success,
      username: GITHUB_USERNAME,
      profileUrl: GITHUB_PROFILE_URL,
      profile,
      totalContributions,
      days,
      repos,
      syncedAt: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": bypassCache
          ? "no-store"
          : "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
