import { NextResponse } from "next/server";

export const revalidate = 3600;

const NPM_USERNAME = "jashwant-456";
const NPM_PROFILE_URL = `https://www.npmjs.com/~${NPM_USERNAME}`;

export type TNpmPackage = {
  name: string;
  version: string;
  description: string;
  keywords: string[];
  date: string;
  publishedAt: string;
  npmUrl: string;
  repositoryUrl?: string;
  homepageUrl?: string;
  license?: string;
  weeklyDownloads: number;
  monthlyDownloads: number;
  installCommand: string;
};

type NpmSearchObject = {
  package: {
    name: string;
    version: string;
    description?: string;
    keywords?: string[];
    date?: string;
    license?: string;
    links?: {
      npm?: string;
      homepage?: string;
      repository?: string;
      bugs?: string;
    };
    publisher?: {
      username?: string;
    };
    maintainers?: { username?: string }[];
  };
};

function formatDate(iso?: string): { formatted: string; iso: string } {
  if (!iso) {
    return { formatted: "", iso: "" };
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return { formatted: "", iso: "" };
  }
  return {
    formatted: parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    iso: parsed.toISOString(),
  };
}

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 7000,
  bypassCache = false
): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "PortfolioNpmSync/1.0",
      },
      signal: controller.signal,
      ...(bypassCache ? { cache: "no-store" as const } : { next: { revalidate: 3600 } }),
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    clearTimeout(timeout);
    return null;
  }
}

async function fetchPackageDownloads(
  packageName: string,
  bypassCache = false
): Promise<{
  weeklyDownloads: number;
  monthlyDownloads: number;
}> {
  const encoded = encodeURIComponent(packageName);
  const [weekRes, monthRes] = await Promise.all([
    fetchJsonWithTimeout<{ downloads?: number }>(
      `https://api.npmjs.org/downloads/point/last-week/${encoded}`,
      5000,
      bypassCache
    ),
    fetchJsonWithTimeout<{ downloads?: number }>(
      `https://api.npmjs.org/downloads/point/last-month/${encoded}`,
      5000,
      bypassCache
    ),
  ]);

  return {
    weeklyDownloads: typeof weekRes?.downloads === "number" ? weekRes.downloads : 0,
    monthlyDownloads: typeof monthRes?.downloads === "number" ? monthRes.downloads : 0,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bypassCache = searchParams.get("fresh") === "1";

  try {
    const byMaintainer = await fetchJsonWithTimeout<{ objects?: NpmSearchObject[] }>(
      `https://registry.npmjs.org/-/v1/search?text=maintainer:${encodeURIComponent(NPM_USERNAME)}&size=50`,
      7000,
      bypassCache
    );

    if (!byMaintainer) {
      return NextResponse.json(
        {
          success: false,
          username: NPM_USERNAME,
          handle: `~${NPM_USERNAME}`,
          profileUrl: NPM_PROFILE_URL,
          count: 0,
          totalMonthlyDownloads: 0,
          packages: [],
          message: "Unable to reach registry.npmjs.org",
        },
        { status: 200 }
      );
    }

    const normalizedUser = NPM_USERNAME.toLowerCase();
    const uniqueMap = new Map<string, NpmSearchObject["package"]>();

    for (const item of byMaintainer.objects ?? []) {
      const pkg = item?.package;
      if (!pkg?.name) continue;

      // Strictly filter out fuzzy/unrelated search results — only include packages owned or maintained by jashwant-456
      const isOwnedByUser =
        pkg.publisher?.username?.toLowerCase() === normalizedUser ||
        (Array.isArray(pkg.maintainers) &&
          pkg.maintainers.some((m) => m.username?.toLowerCase() === normalizedUser));

      if (!isOwnedByUser) continue;

      if (!uniqueMap.has(pkg.name)) {
        uniqueMap.set(pkg.name, pkg);
      }
    }

    const rawPackages = Array.from(uniqueMap.values());

    const enriched: TNpmPackage[] = await Promise.all(
      rawPackages.map(async (pkg) => {
        const downloads = await fetchPackageDownloads(pkg.name, bypassCache);
        const { formatted, iso } = formatDate(pkg.date);

        return {
          name: pkg.name,
          version: pkg.version || "",
          description: pkg.description?.trim() || "",
          keywords: Array.isArray(pkg.keywords) ? pkg.keywords.slice(0, 6) : [],
          date: formatted,
          publishedAt: iso,
          npmUrl: pkg.links?.npm || `https://www.npmjs.com/package/${pkg.name}`,
          repositoryUrl: pkg.links?.repository,
          homepageUrl: pkg.links?.homepage,
          license: pkg.license,
          weeklyDownloads: downloads.weeklyDownloads,
          monthlyDownloads: downloads.monthlyDownloads,
          installCommand: `npm i ${pkg.name}`,
        };
      })
    );

    enriched.sort((a, b) => {
      if (b.monthlyDownloads !== a.monthlyDownloads) {
        return b.monthlyDownloads - a.monthlyDownloads;
      }
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });

    const totalMonthlyDownloads = enriched.reduce((sum, pkg) => sum + pkg.monthlyDownloads, 0);

    return NextResponse.json(
      {
        success: true,
        username: NPM_USERNAME,
        handle: `~${NPM_USERNAME}`,
        profileUrl: NPM_PROFILE_URL,
        count: enriched.length,
        totalMonthlyDownloads,
        syncedAt: new Date().toISOString(),
        packages: enriched,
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
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        username: NPM_USERNAME,
        handle: `~${NPM_USERNAME}`,
        profileUrl: NPM_PROFILE_URL,
        count: 0,
        totalMonthlyDownloads: 0,
        packages: [],
        message: error instanceof Error ? error.message : "Failed to fetch npm packages",
      },
      { status: 200 }
    );
  }
}
