import sanitizeHtml from "sanitize-html";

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

const ALLOWED_MEDIUM_TAGS = [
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
];

const NON_TEXT_TAGS = [
  "script",
  "style",
  "textarea",
  "option",
  "noscript",
  "iframe",
  "svg",
  "math",
  "object",
  "embed",
  "template",
];

function isTrackingPixelUrl(url: string): boolean {
  return url.includes("/_/stat") || url.includes("stat?event=");
}

/**
 * Strictly sanitizes Medium RSS/article HTML using `sanitize-html` (parser-based
 * allowlist, no regex tag/attribute parsing) while faithfully preserving authored
 * text, code blocks (with `<br>` line breaks preserved as `\n`), links, inline
 * formatting, lists, blockquotes, and figures.
 */
export function sanitizeMediumHtml(rawHtml: string, removeFirstHeroUrl?: string): {
  html: string;
  isPreviewOnly: boolean;
} {
  if (!rawHtml) return { html: "", isPreviewOnly: true };

  let removedFirstHero = false;

  // Detect Medium truncation from visible text only (avoids false positives in attrs/comments)
  const rawPlainText = sanitizeHtml(rawHtml, {
    allowedTags: [],
    allowedAttributes: {},
    nonTextTags: NON_TEXT_TAGS,
  });

  // First pass: strict parser-based sanitization with tag/attribute allowlist
  let html = sanitizeHtml(rawHtml, {
    allowedTags: ALLOWED_MEDIUM_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "loading"],
    },
    allowedSchemes: ["http", "https"],
    allowedSchemesByTag: {
      a: ["http", "https"],
      img: ["http", "https"],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    nonTextTags: NON_TEXT_TAGS,
    transformTags: {
      a: (_tagName, attribs): sanitizeHtml.Tag => {
        const rawHref = (attribs.href ?? "").trim();
        if (!isSafeHttpUrl(rawHref)) {
          return { tagName: "a", attribs: {} };
        }
        return {
          tagName: "a",
          attribs: {
            href: rawHref,
            target: "_blank",
            rel: "noopener noreferrer",
          },
        };
      },
      img: (_tagName, attribs): sanitizeHtml.Tag => {
        const rawSrc = (attribs.src ?? "").trim();
        if (!isSafeHttpUrl(rawSrc) || isTrackingPixelUrl(rawSrc)) {
          return { tagName: "img", attribs: {} };
        }
        // Avoid duplicating the lead hero image right under the article title
        if (removeFirstHeroUrl && !removedFirstHero && rawSrc === removeFirstHeroUrl) {
          removedFirstHero = true;
          return { tagName: "img", attribs: {} };
        }
        return {
          tagName: "img",
          attribs: {
            src: rawSrc,
            alt: attribs.alt ?? "",
            loading: "lazy",
          },
        };
      },
    },
    exclusiveFilter: (frame) => {
      if (frame.tag === "img" && !frame.attribs.src) {
        return true;
      }
      if (frame.tag === "figure" && !frame.text.trim() && frame.mediaChildren.length === 0) {
        return true;
      }
      // Remove trailing Medium "Continue reading on ..." boilerplate paragraph
      if (frame.tag === "p" && frame.mediaChildren.length === 0) {
        const text = frame.text.trim();
        if (text.length < 100 && /^continue reading on\b/i.test(text)) {
          return true;
        }
      }
      return false;
    },
  });

  // Normalize canonicalized `<pre>` blocks into `<pre><code>...</code></pre>` with real newlines
  // (input is already strictly sanitized by `sanitize-html` above)
  html = html.replace(/<pre>([\s\S]*?)<\/pre>/g, (_, inner: string) => {
    const withNewlines = inner
      .replace(/<br\s*\/>/g, "\n")
      .replace(/<\/p>\s*<p>/g, "\n\n");
    const plainCode = sanitizeHtml(withNewlines, {
      allowedTags: [],
      allowedAttributes: {},
    });
    return `<pre><code>${plainCode}</code></pre>`;
  });

  html = html.trim();

  const isPreviewOnly =
    /continue reading on medium/i.test(rawPlainText) ||
    stripToPlainText(html).length < 220;

  return { html, isPreviewOnly };
}

export function stripToPlainText(html: string): string {
  const blockSeparated = sanitizeHtml(html, {
    allowedTags: ["p", "br", "div", "li", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote"],
    allowedAttributes: {},
    nonTextTags: [...NON_TEXT_TAGS, "pre", "figcaption"],
  });
  const spaced = blockSeparated.replace(/<\/?(?:p|br|div|li|h[1-6]|blockquote)\s*\/?>/g, " ");
  return decodeHtmlEntities(spaced).replace(/\s+/g, " ").trim();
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
