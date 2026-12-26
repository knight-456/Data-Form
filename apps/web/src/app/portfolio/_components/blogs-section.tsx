"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import type { TMediumStory } from "@/lib/medium";
import { profile } from "../data";
import { newsreader } from "../fonts";
import { SectionHeading } from "./section-heading";
import { CodeBlock } from "./code-block";

function decodeCodeEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function guessLanguage(code: string): string {
  if (/^\s*(class\s+\w+\s*:\s*Service|override\s+fun|val\s+|var\s+)/m.test(code)) {
    return "kotlin";
  }
  if (/^\s*(npm|pnpm|yarn|npx|adb|git|curl)\s+/m.test(code)) {
    return "bash";
  }
  if (/^\s*\{[\s\S]*"[\w-]+"\s*:/m.test(code)) {
    return "json";
  }
  return "typescript";
}

function MediumArticleBody({ html }: { html: string }) {
  // Split verbatim HTML on `<pre><code>...</code></pre>` so code blocks get real syntax highlighting
  const segments = html.split(/(<pre><code>[\s\S]*?<\/code><\/pre>)/gi);

  return (
    <div className="medium-article-body">
      {segments.map((seg, idx) => {
        if (!seg) return null;
        const match = seg.match(/^<pre><code>([\s\S]*?)<\/code><\/pre>$/i);
        if (match) {
          const decoded = decodeCodeEntities(match[1]);
          return (
            <div
              key={`pre-${idx}`}
              className="my-5 rounded-xl border border-border overflow-hidden"
            >
              <CodeBlock code={decoded} language={guessLanguage(decoded)} />
            </div>
          );
        }
        return (
          <div
            key={`html-${idx}`}
            dangerouslySetInnerHTML={{ __html: seg }}
          />
        );
      })}
    </div>
  );
}

type TMediumApiResponse = {
  success: boolean;
  profileUrl: string;
  handle: string;
  count: number;
  syncedAt?: string;
  stories: TMediumStory[];
};

type TArticleDetailResponse = {
  success: boolean;
  source: "medium-rss-full" | "medium-page" | "unavailable";
  isPreviewOnly?: boolean;
  story?: Partial<TMediumStory>;
  message?: string;
};

export function BlogsSection() {
  const [stories, setStories] = useState<TMediumStory[]>([]);
  const [syncState, setSyncState] = useState<"loading" | "live" | "error">("loading");
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAll, setShowAll] = useState(false);

  const [activeBlog, setActiveBlog] = useState<TMediumStory | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailHtml, setDetailHtml] = useState<string>("");
  const [detailIsPreview, setDetailIsPreview] = useState(false);
  const [detailNotice, setDetailNotice] = useState<string | null>(null);
  const [detailSource, setDetailSource] = useState<"rss" | "page">("rss");

  const [copiedLink, setCopiedLink] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const fetchMediumStories = useCallback(async (forceFresh = false) => {
    setSyncState("loading");
    try {
      const url = forceFresh ? "/api/medium?fresh=1" : "/api/medium";
      const res = await fetch(url, forceFresh ? { cache: "no-store" } : undefined);
      if (!res.ok) throw new Error("Medium sync failed");
      const data: TMediumApiResponse = await res.json();
      if (data.success && Array.isArray(data.stories) && data.stories.length > 0) {
        setStories(data.stories);
        setSyncState("live");
      } else {
        setStories([]);
        setSyncState("error");
      }
    } catch {
      setStories([]);
      setSyncState("error");
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    fetchMediumStories(false);
  }, [fetchMediumStories]);

  // Load genuine full article content from `/api/medium/article` whenever a story opens
  useEffect(() => {
    if (!activeBlog) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    setReadProgress(0);
    setCopiedLink(false);

    // Show genuine RSS HTML immediately so the modal feels instant
    setDetailHtml(activeBlog.contentHtml || "");
    setDetailIsPreview(activeBlog.isPreviewOnly);
    setDetailNotice(null);
    setDetailSource("rss");

    const controller = new AbortController();
    let cancelled = false;

    const loadArticleDetail = async () => {
      // Only hit detail endpoint if preview-only or missing contentHtml, or to verify latest verbatim HTML
      if (activeBlog.contentHtml && !activeBlog.isPreviewOnly) {
        return;
      }

      setDetailLoading(true);
      try {
        const res = await fetch(
          `/api/medium/article?url=${encodeURIComponent(activeBlog.mediumUrl)}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data: TArticleDetailResponse = await res.json();
        if (cancelled) return;

        if (data.success && data.story?.contentHtml) {
          setDetailHtml(data.story.contentHtml);
          setDetailIsPreview(Boolean(data.isPreviewOnly));
          setDetailSource(data.source === "medium-page" ? "page" : "rss");
        } else if (data.message) {
          setDetailNotice(data.message);
        }
      } catch {
        // Ignore abort / network errors; keep genuine RSS preview + Medium link
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    };

    loadArticleDetail();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveBlog(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      controller.abort();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeBlog]);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    stories.forEach((story) => {
      story.tags.forEach((tag) => {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      });
    });

    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag]) => tag);

    return ["All", ...sorted];
  }, [stories]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((story) => {
      const matchesTag =
        selectedTag === "All" ||
        story.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());
      const matchesQuery =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.excerpt.toLowerCase().includes(q) ||
        story.tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [stories, selectedTag, searchQuery]);

  const showFeatured =
    selectedTag === "All" && !searchQuery.trim() && filteredStories.length > 0;
  const featuredStory = showFeatured ? filteredStories[0] : null;
  const listStories = showFeatured ? filteredStories.slice(1) : filteredStories;
  const visibleListStories = showAll ? listStories : listStories.slice(0, 6);

  const handleModalScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const total = el.scrollHeight - el.clientHeight;
    setReadProgress(total > 0 ? Math.min(100, Math.max(0, (el.scrollTop / total) * 100)) : 0);
  };

  const handleCopyArticleUrl = () => {
    if (!activeBlog?.mediumUrl) return;
    navigator.clipboard.writeText(activeBlog.mediumUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <section
      id="blogs"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 border-t border-border scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Writing · Medium"
        title="Notes from shipping in production"
        description="Pulled directly from my Medium handle—verbatim articles, code snippets, and images straight from the original posts."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchMediumStories(true)}
              disabled={syncState === "loading"}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-medium text-muted-foreground hover:text-foreground transition-colors disabled:opacity-60"
              title="Refresh stories from Medium RSS"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncState === "loading" ? "animate-spin" : ""}`}
              />
              <span>Sync</span>
            </button>
            <a
              href={profile.medium}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-brand hover:underline underline-offset-4 whitespace-nowrap"
            >
              {profile.mediumHandle}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        }
      />

      {/* Quiet filter & search bar with sliding layoutId underline */}
      {stories.length > 0 && (
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div className="relative min-w-0 flex-1">
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pr-8">
              {allTags.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSelectedTag(tag);
                      setShowAll(false);
                    }}
                    className={`relative cursor-pointer shrink-0 text-[13px] pb-1.5 transition-colors ${
                      active
                        ? "text-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tag}
                    {active && (
                      <motion.span
                        layoutId="medium-active-tag"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-brand"
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent sm:hidden"
            />
          </div>

          <div className="relative w-full sm:w-60 shrink-0">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="medium-story-search"
              name="mediumStorySearch"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search Medium stories"
              className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-card border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {syncState === "loading" && stories.length === 0 && (
        <div className="divide-y divide-border border-b border-border mt-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="py-7 animate-pulse space-y-3">
              <div className="h-3 w-40 rounded bg-muted" />
              <div className="h-6 w-3/4 rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted/70" />
            </div>
          ))}
        </div>
      )}

      {/* Honest offline / unavailable state */}
      {syncState === "error" && stories.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
          <p className="text-sm font-medium text-foreground">
            Couldn&apos;t load stories from Medium right now.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fetchMediumStories(true)}
              className="cursor-pointer px-4 py-2 rounded-full text-xs font-medium border border-border bg-card hover:text-brand"
            >
              Try again
            </button>
            <a
              href={profile.medium}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-foreground text-background"
            >
              Read on Medium <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      {/* Featured Lead Story */}
      <AnimatePresence mode="wait">
        {featuredStory && (
          <motion.article
            key={featuredStory.mediumUrl}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="py-8 border-b border-border grid gap-6 md:grid-cols-[1.25fr_0.75fr] md:items-center group"
          >
            <div className="min-w-0">
              <p className="portfolio-mono text-[11px] text-muted-foreground">
                <span className="text-brand font-medium">Latest</span>
                {featuredStory.date ? ` · ${featuredStory.date}` : ""}
                {featuredStory.readTime ? ` · ${featuredStory.readTime}` : ""}
              </p>

              <h3 className="portfolio-serif mt-2.5 text-2xl sm:text-[1.9rem] font-normal leading-[1.18] tracking-[-0.015em] text-foreground">
                <button
                  type="button"
                  onClick={() => setActiveBlog(featuredStory)}
                  className="cursor-pointer text-left hover:text-brand transition-colors"
                >
                  {featuredStory.title}
                </button>
              </h3>

              <p className="mt-3 text-[15px] leading-[1.65] text-muted-foreground">
                {featuredStory.excerpt}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setActiveBlog(featuredStory)}
                  className="cursor-pointer inline-flex items-center gap-1.5 text-foreground hover:text-brand transition-colors underline decoration-border underline-offset-4 hover:decoration-brand"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Read full story
                </button>
                <a
                  href={featuredStory.mediumUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  Open on Medium
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {featuredStory.thumbnail && (
              <button
                type="button"
                onClick={() => setActiveBlog(featuredStory)}
                className="cursor-pointer relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted text-left"
                aria-label={`Read ${featuredStory.title}`}
              >
                <img
                  src={featuredStory.thumbnail}
                  alt={featuredStory.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </button>
            )}
          </motion.article>
        )}
      </AnimatePresence>

      {/* Clean Editorial Article Index Rows */}
      {visibleListStories.length > 0 ? (
        <div className="divide-y divide-border border-b border-border">
          <AnimatePresence initial={false}>
            {visibleListStories.map((post) => (
              <motion.article
                key={post.mediumUrl}
                layout="position"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="py-6 group grid gap-4 sm:grid-cols-[1fr_160px] sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 portfolio-mono text-[11px] text-muted-foreground">
                    {post.date && <span>{post.date}</span>}
                    {post.readTime && (
                      <>
                        <span>·</span>
                        <span>{post.readTime}</span>
                      </>
                    )}
                    {post.tags[0] && (
                      <>
                        <span>·</span>
                        <span className="text-brand">{post.tags[0]}</span>
                      </>
                    )}
                  </div>

                  <h3 className="portfolio-serif mt-1.5 text-xl sm:text-[1.32rem] font-normal leading-snug text-foreground">
                    <button
                      type="button"
                      onClick={() => setActiveBlog(post)}
                      className="cursor-pointer text-left hover:text-brand transition-colors"
                    >
                      {post.title}
                    </button>
                  </h3>

                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-muted-foreground line-clamp-2 max-w-2xl">
                    {post.excerpt}
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setActiveBlog(post)}
                      className="cursor-pointer text-foreground hover:text-brand transition-colors"
                    >
                      Read article →
                    </button>
                    <a
                      href={post.mediumUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors"
                    >
                      Medium
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {post.thumbnail && (
                  <button
                    type="button"
                    onClick={() => setActiveBlog(post)}
                    className="cursor-pointer hidden sm:block relative aspect-[16/9] w-[160px] overflow-hidden rounded-lg border border-border bg-muted shrink-0"
                    aria-label={`Read ${post.title}`}
                  >
                    <img
                      src={post.thumbnail}
                      alt={post.title}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </button>
                )}
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        stories.length > 0 &&
        !featuredStory && (
          <div className="py-12 text-center border-b border-border">
            <p className="text-sm text-foreground font-medium">
              No articles matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedTag("All");
              }}
              className="mt-3 cursor-pointer px-4 py-2 rounded-full text-xs font-medium bg-foreground text-background"
            >
              Reset filters
            </button>
          </div>
        )
      )}

      {/* Show all toggle */}
      {listStories.length > 6 && (
        <div className="mt-7 flex items-center justify-between gap-4 flex-wrap">
          <p className="portfolio-mono text-xs text-muted-foreground">
            Showing {(featuredStory ? 1 : 0) + visibleListStories.length} of{" "}
            {filteredStories.length} stories · synced live from Medium
          </p>
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border border-border bg-card text-foreground hover:border-brand hover:text-brand transition-colors"
          >
            {showAll ? (
              <>
                Show fewer <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Show all {filteredStories.length} stories{" "}
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Animated Warm Paper Reader Modal displaying genuine Medium content */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {activeBlog && (
              <motion.div
                key="medium-reader-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`${newsreader.variable} portfolio-theme fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-5 bg-black/45 dark:bg-black/75 backdrop-blur-sm`}
                role="dialog"
                aria-modal="true"
                aria-label={activeBlog.title}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setActiveBlog(null);
                }}
              >
                <motion.div
                  key="medium-reader-dialog"
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="w-full h-[100dvh] sm:h-auto sm:max-h-[90vh] sm:max-w-3xl bg-background text-foreground sm:border border-border rounded-none sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col"
                >
                  {/* Reading Progress Bar */}
                  <div className="h-[2px] w-full bg-muted shrink-0">
                    <div
                      className="h-full bg-brand transition-[width] duration-75"
                      style={{ width: `${readProgress}%` }}
                    />
                  </div>

                  {/* Reader Header */}
                  <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-border bg-card shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src="/resume/jashwant_photo.webp"
                        alt={profile.name}
                        className="w-9 h-9 rounded-full object-cover object-top border border-border shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {profile.name}
                        </p>
                        <p className="portfolio-mono text-[11px] text-muted-foreground truncate">
                          <span className="hidden sm:inline">
                            {activeBlog.date}
                            {activeBlog.readTime ? ` · ${activeBlog.readTime}` : ""}
                          </span>
                          <span className="sm:hidden">
                            {activeBlog.readTime || activeBlog.date}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyArticleUrl}
                        className="cursor-pointer p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title="Copy Medium link"
                        aria-label="Copy article link"
                      >
                        {copiedLink ? (
                          <Check className="w-4 h-4 text-brand" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <a
                        href={activeBlog.mediumUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
                      >
                        <span className="hidden sm:inline">Original on Medium</span>
                        <span className="sm:hidden">Medium</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setActiveBlog(null)}
                        className="cursor-pointer p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        aria-label="Close article"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Authentic Medium Article */}
                  <div
                    ref={scrollContainerRef}
                    onScroll={handleModalScroll}
                    className="flex-1 overflow-y-auto px-5 py-7 sm:px-10 sm:py-10"
                  >
                    <article className="mx-auto max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 mb-4">
                        {activeBlog.tags.map((tag) => (
                          <span
                            key={tag}
                            className="portfolio-mono text-[11px] text-brand bg-muted px-2.5 py-0.5 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <h2 className="portfolio-serif text-2xl sm:text-[2.1rem] font-normal leading-[1.16] tracking-[-0.02em] text-foreground">
                        {activeBlog.title}
                      </h2>

                      <p className="mt-3 portfolio-mono text-[11px] text-muted-foreground">
                        Published on Medium ({profile.mediumHandle}) ·{" "}
                        {detailSource === "page" ? "loaded from article page" : "verbatim RSS edition"}
                      </p>

                      {activeBlog.thumbnail && (
                        <div className="mt-6 rounded-xl overflow-hidden border border-border bg-muted">
                          <img
                            src={activeBlog.thumbnail}
                            alt={activeBlog.title}
                            className="w-full h-auto max-h-96 object-cover"
                          />
                        </div>
                      )}

                      {detailLoading && (
                        <div className="mt-6 inline-flex items-center gap-2 text-xs text-muted-foreground">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-brand" />
                          <span>Checking Medium for full article…</span>
                        </div>
                      )}

                      <div className="mt-6 pt-5 border-t border-border">
                        {detailHtml ? (
                          <MediumArticleBody html={detailHtml} />
                        ) : (
                          <p className="text-[15.5px] leading-[1.7] text-muted-foreground">
                            {activeBlog.excerpt}
                          </p>
                        )}
                      </div>

                      {(detailIsPreview || detailNotice) && (
                        <div className="mt-8 rounded-xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {detailNotice ||
                              "Medium only returned a preview for this article. Open the original post on Medium to read the complete piece."}
                          </p>
                          <a
                            href={activeBlog.mediumUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
                          >
                            Continue on Medium
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}

                      <div className="mt-10 pt-5 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
                        <span>Originally published by {profile.name} on Medium.</span>
                        <a
                          href={activeBlog.mediumUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-brand font-medium hover:underline underline-offset-4"
                        >
                          View on medium.com
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </article>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
