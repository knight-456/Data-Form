import { NextResponse } from "next/server";
import {
  MEDIUM_FEED_URL,
  MEDIUM_HANDLE,
  MEDIUM_PROFILE_URL,
  parseMediumRss,
} from "@/lib/medium";

export const revalidate = 3600;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bypassCache = searchParams.get("fresh") === "1";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(MEDIUM_FEED_URL, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioMediumSync/2.0)",
      },
      signal: controller.signal,
      ...(bypassCache ? { cache: "no-store" as const } : { next: { revalidate: 3600 } }),
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          profileUrl: MEDIUM_PROFILE_URL,
          handle: MEDIUM_HANDLE,
          count: 0,
          stories: [],
          message: `Medium feed responded with HTTP ${response.status}`,
        },
        { status: 200 }
      );
    }

    const xml = await response.text();
    const stories = parseMediumRss(xml);

    return NextResponse.json(
      {
        success: stories.length > 0,
        profileUrl: MEDIUM_PROFILE_URL,
        handle: MEDIUM_HANDLE,
        count: stories.length,
        syncedAt: new Date().toISOString(),
        stories,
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
        profileUrl: MEDIUM_PROFILE_URL,
        handle: MEDIUM_HANDLE,
        count: 0,
        stories: [],
        message: error instanceof Error ? error.message : "Failed to fetch Medium feed",
      },
      { status: 200 }
    );
  }
}
