import { NextResponse } from "next/server";
import {
  MEDIUM_FEED_URL,
  MEDIUM_HANDLE,
  canonicalMediumPath,
  extractThumbnail,
  parseMediumRss,
  sanitizeMediumHtml,
  stripToPlainText,
} from "@/lib/medium";

export const revalidate = 3600;

function isAllowedMediumArticleUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname !== "medium.com" && parsed.hostname !== "www.medium.com") {
      return null;
    }
    if (!parsed.pathname.toLowerCase().startsWith(`/${MEDIUM_HANDLE.toLowerCase()}/`)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url") || "";
  const validated = isAllowedMediumArticleUrl(rawUrl);

  if (!validated) {
    return NextResponse.json(
      { success: false, error: "Invalid Medium article URL for this author." },
      { status: 400 }
    );
  }

  const targetPath = canonicalMediumPath(validated.toString());

  // 1. Prefer Medium's official RSS `<content:encoded>` — it contains the full verbatim HTML
  try {
    const rssRes = await fetch(MEDIUM_FEED_URL, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9",
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioMediumSync/2.0)",
      },
      next: { revalidate: 3600 },
    });

    if (rssRes.ok) {
      const xml = await rssRes.text();
      const stories = parseMediumRss(xml);
      const match = stories.find(
        (story) => canonicalMediumPath(story.mediumUrl) === targetPath
      );

      if (match && match.contentHtml && !match.isPreviewOnly) {
        return NextResponse.json(
          {
            success: true,
            source: "medium-rss-full",
            isPreviewOnly: false,
            story: match,
          },
          {
            status: 200,
            headers: {
              "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
            },
          }
        );
      }
    }
  } catch {
    // Fall through to public article page check below
  }

  // 2. Fallback: fetch public article page if not in latest 10 RSS items
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const pageRes = await fetch(validated.toString(), {
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioMediumSync/2.0)",
      },
      redirect: "error",
      signal: controller.signal,
      next: { revalidate: 3600 },
    });

    clearTimeout(timeout);

    if (!pageRes.ok) {
      return NextResponse.json(
        {
          success: false,
          source: "unavailable",
          mediumUrl: validated.toString(),
          message: `Medium article page returned HTTP ${pageRes.status}. Open directly on Medium to read.`,
        },
        { status: 200 }
      );
    }

    const pageHtml = await pageRes.text();

    // Detect anti-bot challenge or member-only paywall honestly (never bypass)
    const isBlocked =
      /just a moment\.\.\./i.test(pageHtml) ||
      /cf-browser-verification/i.test(pageHtml) ||
      /challenge-platform/i.test(pageHtml);

    if (isBlocked) {
      return NextResponse.json(
        {
          success: false,
          source: "unavailable",
          mediumUrl: validated.toString(),
          message: "Open directly on Medium to view the complete article.",
        },
        { status: 200 }
      );
    }

    const isPaywalled = /isLocked["']?\s*:\s*true/i.test(pageHtml);
    const articleMatch = pageHtml.match(/<article[^>]*>([\s\S]*?)<\/article>/i);

    if (!articleMatch) {
      return NextResponse.json(
        {
          success: false,
          source: "unavailable",
          mediumUrl: validated.toString(),
          message: "Could not extract article body. Open directly on Medium to read.",
        },
        { status: 200 }
      );
    }

    const rawArticleHtml = articleMatch[1];
    const thumbnail = extractThumbnail(rawArticleHtml);
    const { html: contentHtml, isPreviewOnly } = sanitizeMediumHtml(rawArticleHtml, thumbnail);
    const plainLen = stripToPlainText(contentHtml).length;

    if (plainLen < 120) {
      return NextResponse.json(
        {
          success: false,
          source: "unavailable",
          mediumUrl: validated.toString(),
          message: "Open directly on Medium to view the complete article.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        source: "medium-page",
        isPreviewOnly: isPreviewOnly || isPaywalled,
        story: {
          mediumUrl: validated.toString(),
          contentHtml,
          thumbnail,
          isPreviewOnly: isPreviewOnly || isPaywalled,
          source: "medium-page",
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch {
    clearTimeout(timeout);
    return NextResponse.json(
      {
        success: false,
        source: "unavailable",
        mediumUrl: validated.toString(),
        message: "Unable to load article detail right now. Open directly on Medium to read.",
      },
      { status: 200 }
    );
  }
}
