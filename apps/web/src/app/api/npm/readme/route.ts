import { NextResponse } from "next/server";

export const revalidate = 3600;

const NPM_USERNAME = "jashwant-456";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawName = (searchParams.get("name") || "").trim();
  const bypassCache = searchParams.get("fresh") === "1";

  // Allow valid npm package names only (including scoped @scope/pkg)
  if (!rawName || !/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/i.test(rawName)) {
    return NextResponse.json({ success: false, error: "Invalid package name." }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(rawName)}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "PortfolioNpmSync/2.0",
      },
      signal: controller.signal,
      ...(bypassCache ? { cache: "no-store" as const } : { next: { revalidate: 3600 } }),
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: `Registry returned HTTP ${res.status}` },
        { status: 200 }
      );
    }

    const data = (await res.json()) as {
      name?: string;
      description?: string;
      readme?: string;
      license?: string;
      homepage?: string;
      repository?: { url?: string } | string;
      "dist-tags"?: { latest?: string };
      maintainers?: { name?: string }[];
    };

    const isOwned =
      Array.isArray(data.maintainers) &&
      data.maintainers.some((m) => m.name?.toLowerCase() === NPM_USERNAME.toLowerCase());

    if (!isOwned) {
      return NextResponse.json(
        { success: false, error: "Package is not maintained by this author." },
        { status: 403 }
      );
    }

    const repoRaw =
      typeof data.repository === "string" ? data.repository : data.repository?.url || "";
    const repoUrl = repoRaw
      .replace(/^git\+/, "")
      .replace(/\.git$/, "")
      .replace(/^git:\/\//, "https://");

    return NextResponse.json(
      {
        success: true,
        name: data.name || rawName,
        version: data["dist-tags"]?.latest || "",
        description: data.description || "",
        license: data.license || "",
        homepage: data.homepage || "",
        repositoryUrl: repoUrl.startsWith("https://") ? repoUrl : "",
        npmUrl: `https://www.npmjs.com/package/${data.name || rawName}`,
        readme: typeof data.readme === "string" ? data.readme : "",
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
    clearTimeout(timeout);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load package README.",
      },
      { status: 200 }
    );
  }
}
