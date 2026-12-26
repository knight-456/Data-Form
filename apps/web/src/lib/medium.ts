export const MEDIUM_HANDLE = "@rana.jashwant07";
export const MEDIUM_FEED_URL = `https://medium.com/feed/${MEDIUM_HANDLE}`;
export const MEDIUM_PROFILE_URL = `https://medium.com/${MEDIUM_HANDLE}`;

export type TMediumStory = {
  slug: string;
  title: string;
  mediumUrl: string;
  excerpt: string;
  contentHtml: string;
  date: string;
  publishedAt: string;
  readTime: string;
  tags: string[];
  thumbnail?: string;
  isPreviewOnly: boolean;
  source: "medium-live" | "medium-page";
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function unwrapCdata(input: string): string {
  return input.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1").trim();
}

export function extractTag(xml: string, tagName: string): string {
  const escaped = tagName.replace(":", "\\:");
  const regex = new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`, "i");
  const match = xml.match(regex);
  if (!match) return "";
  return unwrapCdata(match[1].trim());
}

export function extractAllTags(xml: string, tagName: string): string[] {
  const escaped = tagName.replace(":", "\\:");
  const regex = new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`, "gi");
  const results: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(xml)) !== null) {
    const val = decodeHtmlEntities(unwrapCdata(match[1].trim()));
    if (val) results.push(val);
  }
  return results;
}

function formatTagLabel(tag: string): string {
  return tag
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (lower === "ios") return "iOS";
      if (lower === "api" || lower === "apis") return lower.toUpperCase();
      if (lower === "sdk") return "SDK";
      if (lower === "oem") return "OEM";
      if (lower === "gps") return "GPS";
      if (lower === "ui" || lower === "ux") return lower.toUpperCase();
      if (lower === "js" || lower === "ts") return lower.toUpperCase();
      if (lower === "nextjs") return "Next.js";
      if (lower === "javascript") return "JavaScript";
      if (lower === "typescript") return "TypeScript";
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export function extractThumbnail(html: string): string | undefined {
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = imgRegex.exec(html)) !== null) {
    const src = decodeHtmlEntities(match[1]);
    if (
      src &&
      isSafeHttpUrl(src) &&
      !src.includes("/_/stat") &&
      !src.includes("stat?event=")
    ) {
      return src;
    }
  }
  return undefined;
}

/**
 * Strictly sanitizes Medium RSS/article HTML into clean semantic HTML while
 * faithfully preserving the exact authored text, code blocks (with `<br>` line
 * breaks preserved!), links, inline formatting, lists, blockquotes, and figures.
 */
export function sanitizeMediumHtml(rawHtml: string, removeFirstHeroUrl?: string): {
  html: string;
  isPreviewOnly: boolean;
} {
  if (!rawHtml) return { html: "", isPreviewOnly: true };

  // Strip dangerous/non-content blocks first
  let html = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "")
    // Remove invisible Medium tracking pixels
    .replace(/<img[^>]*src=["'][^"']*(?:\/_\/stat|stat\?event=)[^"']*["'][^>]*\/?>/gi, "")
    // Remove trailing Medium "Continue reading on Medium" link paragraph
    .replace(/<p[^>]*>\s*<a[^>]*>[^<]*Continue reading on[^<]*<\/a>\s*<\/p>/gi, "")
    // Normalize Medium's `<pre>` line breaks: preserve `<br>` as real newlines and strip inner formatting tags
    .replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_, inner) => {
      const normalized = inner
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
        .replace(/<[^>]+>/g, "");
      return `<pre><code>${normalized}</code></pre>`;
    });

  // Check if Medium truncated the post
  const isPreviewOnly =
    /continue reading on medium/i.test(rawHtml) ||
    stripToPlainText(html).length < 220;

  // Allowlist tags strictly
  const allowedTags = new Set([
    "h1",
    "h2",
    "h3",
    "h4",
    "p",
    "br",
    "hr",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "code",
    "pre",
    "blockquote",
    "ul",
    "ol",
    "li",
    "a",
    "figure",
    "figcaption",
    "img",
  ]);

  let removedFirstHero = false;

  html = html.replace(/<\/?([a-zA-Z0-9]+)(\s[^>]*)?\/?>/g, (full, rawTag, rawAttrs = "") => {
    const tag = rawTag.toLowerCase();
    const isClosing = full.startsWith("</");

    if (!allowedTags.has(tag)) return "";

    if (isClosing) {
      if (tag === "br" || tag === "hr" || tag === "img") return "";
      return `</${tag}>`;
    }

    if (tag === "br") return "<br />";
    if (tag === "hr") return "<hr />";

    if (tag === "a") {
      const hrefMatch = rawAttrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = decodeHtmlEntities(hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "");
      if (!isSafeHttpUrl(rawHref)) return "<a>";
      return `<a href="${escapeHtmlAttr(rawHref)}" target="_blank" rel="noopener noreferrer">`;
    }

    if (tag === "img") {
      const srcMatch = rawAttrs.match(/src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const altMatch = rawAttrs.match(/alt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const rawSrc = decodeHtmlEntities(srcMatch?.[1] ?? srcMatch?.[2] ?? srcMatch?.[3] ?? "");
      if (!isSafeHttpUrl(rawSrc) || rawSrc.includes("/_/stat") || rawSrc.includes("stat?event=")) {
        return "";
      }
      // Avoid duplicating the lead hero image right under the article title
      if (removeFirstHeroUrl && !removedFirstHero && rawSrc === removeFirstHeroUrl) {
        removedFirstHero = true;
        return "";
      }
      const alt = escapeHtmlAttr(decodeHtmlEntities(altMatch?.[1] ?? altMatch?.[2] ?? ""));
      return `<img src="${escapeHtmlAttr(rawSrc)}" alt="${alt}" loading="lazy" />`;
    }

    return `<${tag}>`;
  });

  // Clean empty `<figure></figure>` wrappers left after stripping tracking pixel or hero image
  html = html.replace(/<figure>\s*<\/figure>/gi, "").trim();

  return { html, isPreviewOnly };
}

export function stripToPlainText(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<figcaption[\s\S]*?<\/figcaption>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function buildSlug(link: string, title: string): string {
  try {
    const parsed = new URL(link);
    const segments = parsed.pathname.split("/").filter(Boolean);
    const last = segments[segments.length - 1];
    if (last) {
      return last.replace(/-[0-9a-f]{8,}$/i, "").toLowerCase();
    }
  } catch {
    // fallback below
  }
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function canonicalMediumPath(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/\/+$/, "").toLowerCase();
  } catch {
    return url.split("?")[0].replace(/\/+$/, "").toLowerCase();
  }
}

export function formatDate(pubDate: string): { formatted: string; iso: string } {
  const parsed = new Date(pubDate);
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

export function parseMediumRss(xml: string): TMediumStory[] {
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  const stories: TMediumStory[] = [];
  const seenTitles = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const itemXml = match[1];
    const title = decodeHtmlEntities(extractTag(itemXml, "title"));
    const rawLink = decodeHtmlEntities(
      extractTag(itemXml, "link") || extractTag(itemXml, "guid")
    );
    if (!title || !rawLink) continue;

    // Deduplicate identical titles (RSS lists newest first)
    const normalizedTitle = title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seenTitles.has(normalizedTitle)) continue;
    seenTitles.add(normalizedTitle);

    const cleanLink = rawLink.split("?")[0];
    const pubDate = decodeHtmlEntities(extractTag(itemXml, "pubDate"));
    const rawHtml =
      extractTag(itemXml, "content:encoded") || extractTag(itemXml, "description");
    const rawCategories = extractAllTags(itemXml, "category");

    const thumbnail = extractThumbnail(rawHtml);
    const { html: contentHtml, isPreviewOnly } = sanitizeMediumHtml(rawHtml, thumbnail);

    const plainText = stripToPlainText(rawHtml);
    const wordCount = plainText ? plainText.split(/\s+/).length : 0;
    const readMinutes = Math.max(2, Math.ceil(wordCount / 220));
    const excerpt =
      plainText.length > 200
        ? `${plainText.slice(0, 197).trimEnd()}...`
        : plainText;

    const { formatted, iso } = formatDate(pubDate);
    const tags = rawCategories.slice(0, 4).map(formatTagLabel);

    stories.push({
      slug: buildSlug(cleanLink, title),
      title,
      mediumUrl: cleanLink,
      excerpt,
      contentHtml,
      date: formatted,
      publishedAt: iso,
      readTime: `${readMinutes} min read`,
      tags,
      thumbnail,
      isPreviewOnly,
      source: "medium-live",
    });
  }

  return stories;
}
