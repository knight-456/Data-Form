"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  GitBranch,
  Loader2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { TNpmPackage } from "@/app/api/npm/route";
import { profile } from "../data";
import { newsreader } from "../fonts";
import { SectionHeading } from "./section-heading";
import { MarkdownRenderer } from "./markdown-renderer";
import { hasPackagePlayground, PackagePlayground } from "./package-playground";

type TNpmApiResponse = {
  success: boolean;
  username: string;
  handle: string;
  profileUrl: string;
  count: number;
  totalMonthlyDownloads: number;
  syncedAt?: string;
  packages: TNpmPackage[];
};

type TReadmeResponse = {
  success: boolean;
  name?: string;
  version?: string;
  description?: string;
  license?: string;
  repositoryUrl?: string;
  npmUrl?: string;
  readme?: string;
  error?: string;
};

type TPackageManager = "npm" | "pnpm" | "yarn";

function formatDownloads(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}k`;
  return num.toLocaleString();
}

function getInstallCmd(pm: TPackageManager, name: string): string {
  if (name.startsWith("create-")) {
    const shortName = name.replace(/^create-/, "");
    if (pm === "pnpm") return `pnpm create ${shortName}`;
    if (pm === "yarn") return `yarn create ${shortName}`;
    return `npx ${name}`;
  }
  if (pm === "pnpm") return `pnpm add ${name}`;
  if (pm === "yarn") return `yarn add ${name}`;
  return `npm i ${name}`;
}

export function PackagesSection() {
  const [packages, setPackages] = useState<TNpmPackage[]>([]);
  const [totalDownloads, setTotalDownloads] = useState<number>(0);
  const [syncState, setSyncState] = useState<"loading" | "live" | "error">("loading");
  const [pkgManager, setPkgManager] = useState<TPackageManager>("npm");
  const [copiedPkg, setCopiedPkg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openPlaygrounds, setOpenPlaygrounds] = useState<Record<string, boolean>>({});

  const togglePlayground = (name: string) => {
    setOpenPlaygrounds((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  // README Modal state
  const [activePkg, setActivePkg] = useState<TNpmPackage | null>(null);
  const [readme, setReadme] = useState<string>("");
  const [readmeLoading, setReadmeLoading] = useState(false);
  const [readmeError, setReadmeError] = useState<string | null>(null);
  const [copiedModalCmd, setCopiedModalCmd] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchPackages = useCallback(async (forceFresh = false) => {
    setSyncState("loading");
    try {
      const url = forceFresh ? "/api/npm?fresh=1" : "/api/npm";
      const res = await fetch(url, forceFresh ? { cache: "no-store" } : undefined);
      if (!res.ok) throw new Error("npm registry fetch failed");
      const data: TNpmApiResponse = await res.json();
      if (data.success && Array.isArray(data.packages)) {
        setPackages(data.packages);
        setTotalDownloads(data.totalMonthlyDownloads || 0);
        setSyncState("live");
      } else {
        setPackages([]);
        setTotalDownloads(0);
        setSyncState("error");
      }
    } catch {
      setPackages([]);
      setTotalDownloads(0);
      setSyncState("error");
    }
  }, []);

  useEffect(() => {
    fetchPackages(false);
  }, [fetchPackages]);

  // Fetch live README straight from registry.npmjs.org when modal opens
  useEffect(() => {
    if (!activePkg) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    setReadme("");
    setReadmeError(null);
    setReadmeLoading(true);
    setCopiedModalCmd(false);

    const controller = new AbortController();
    let cancelled = false;

    fetch(`/api/npm/readme?name=${encodeURIComponent(activePkg.name)}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data: TReadmeResponse) => {
        if (cancelled) return;
        if (data.success && data.readme) {
          setReadme(data.readme);
        } else {
          setReadmeError(
            data.error || "No README found on npm for this package."
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReadmeError("Could not load README from npm right now.");
        }
      })
      .finally(() => {
        if (!cancelled) setReadmeLoading(false);
      });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePkg(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      controller.abort();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activePkg]);

  const handleCopyInstall = (pkgName: string) => {
    navigator.clipboard.writeText(getInstallCmd(pkgManager, pkgName));
    setCopiedPkg(pkgName);
    setTimeout(() => setCopiedPkg(null), 2000);
  };

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return packages;
    return packages.filter(
      (pkg) =>
        pkg.name.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q) ||
        pkg.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [packages, searchQuery]);

  return (
    <section
      id="packages"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 border-t border-border scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Open Source · npm"
        title="Packages I've published"
        description="Synced directly from the npm registry—real packages, live versions, real downloads, and full README previews."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-lg border border-border bg-card p-0.5 text-xs"
              role="group"
              aria-label="Package manager"
            >
              {(["npm", "pnpm", "yarn"] as const).map((pm) => {
                const active = pkgManager === pm;
                return (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPkgManager(pm)}
                    className={`relative cursor-pointer portfolio-mono px-2.5 py-1 rounded-md transition-colors ${
                      active
                        ? "text-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="npm-pm-pill"
                        transition={{ type: "spring", stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-muted"
                      />
                    )}
                    <span className="relative z-10">{pm}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => fetchPackages(true)}
              disabled={syncState === "loading"}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-medium text-muted-foreground hover:text-foreground transition-colors disabled:opacity-60"
              title="Refresh from npm registry"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncState === "loading" ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>

            <a
              href={profile.npm}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-brand hover:underline underline-offset-4 whitespace-nowrap"
            >
              {profile.npmHandle}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        }
      />

      {syncState === "live" && packages.length > 0 && (
        <p className="mt-5 portfolio-mono text-xs text-muted-foreground">
          {packages.length} {packages.length === 1 ? "package" : "packages"} on{" "}
          npmjs.com/{profile.npmHandle}
          {totalDownloads > 0
            ? ` · ${formatDownloads(totalDownloads)} downloads in the last 30 days`
            : ""}
        </p>
      )}

      {packages.length > 3 && (
        <div className="mt-5 relative max-w-xs">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="npm-package-search"
            name="npmPackageSearch"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter packages..."
            aria-label="Filter npm packages"
            className="w-full pl-8 pr-8 py-2 rounded-lg bg-card border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Clear filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {syncState === "loading" && packages.length === 0 && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-border bg-card p-6 space-y-4 animate-pulse"
            >
              <div className="flex justify-between">
                <div className="h-5 w-40 rounded bg-muted" />
                <div className="h-5 w-16 rounded bg-muted" />
              </div>
              <div className="h-10 w-full rounded bg-muted/70" />
              <div className="h-10 w-full rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      )}

      {filteredPackages.length > 0 && (
        <div
          className={`mt-8 grid gap-5 ${
            filteredPackages.length === 1 ? "grid-cols-1 max-w-2xl" : "md:grid-cols-2"
          }`}
        >
          {filteredPackages.map((pkg) => {
            const cmd = getInstallCmd(pkgManager, pkg.name);
            const isCopied = copiedPkg === pkg.name;

            return (
              <motion.article
                key={pkg.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/25 min-w-0"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="portfolio-mono text-[17px] font-medium text-foreground break-all">
                      {pkg.name}
                    </h3>
                    {pkg.version && (
                      <span className="portfolio-mono text-[11px] px-2 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                        v{pkg.version}
                      </span>
                    )}
                  </div>

                  {pkg.description && (
                    <p className="mt-2.5 text-[14px] leading-[1.6] text-muted-foreground">
                      {pkg.description}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCopyInstall(pkg.name)}
                    className="mt-5 w-full cursor-pointer flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-muted/75 hover:bg-muted border border-border text-left transition-colors min-w-0"
                    title="Copy install command"
                  >
                    <span className="portfolio-mono text-xs text-foreground truncate">
                      <span className="text-brand select-none mr-1.5">$</span>
                      {cmd}
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground inline-flex items-center gap-1">
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-brand" />
                          <span className="text-brand font-medium">Copied</span>
                        </>
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>

                  {/* Optional Interactive Playground for matching real packages */}
                  {hasPackagePlayground(pkg.name) && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => togglePlayground(pkg.name)}
                        aria-expanded={Boolean(openPlaygrounds[pkg.name])}
                        className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:underline underline-offset-4"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>
                          {openPlaygrounds[pkg.name]
                            ? "Hide interactive demo"
                            : "Try interactive demo"}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            openPlaygrounds[pkg.name] ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {openPlaygrounds[pkg.name] && (
                          <motion.div
                            key={`${pkg.name}-playground`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pt-3">
                              <PackagePlayground
                                packageName={pkg.name}
                                pkgManager={pkgManager}
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>

                {/* Footer Metadata & README Trigger */}
                <div className="mt-5 pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {pkg.monthlyDownloads > 0 && (
                      <span className="inline-flex items-center gap-1 text-foreground font-medium">
                        <Download className="w-3.5 h-3.5 text-brand" />
                        {formatDownloads(pkg.monthlyDownloads)}/mo
                      </span>
                    )}
                    {pkg.date && <span>{pkg.date}</span>}
                    {pkg.license && <span>{pkg.license}</span>}
                  </div>

                  <div className="flex items-center gap-3.5 font-medium">
                    <button
                      type="button"
                      onClick={() => setActivePkg(pkg)}
                      className="cursor-pointer inline-flex items-center gap-1 text-foreground hover:text-brand transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      README
                    </button>
                    {pkg.repositoryUrl && (
                      <a
                        href={pkg.repositoryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                      >
                        <GitBranch className="w-3.5 h-3.5" />
                        Source
                      </a>
                    )}
                    <a
                      href={pkg.npmUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-brand hover:underline underline-offset-4"
                    >
                      npm
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {syncState !== "loading" && filteredPackages.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
          <p className="text-sm text-foreground font-medium">
            {searchQuery
              ? `No packages matched “${searchQuery}”.`
              : "Couldn't reach the npm registry right now."}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="cursor-pointer px-4 py-2 rounded-full text-xs font-medium bg-foreground text-background"
              >
                Clear filter
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => fetchPackages(true)}
                  className="cursor-pointer px-4 py-2 rounded-full text-xs font-medium border border-border bg-card hover:text-brand"
                >
                  Try again
                </button>
                <a
                  href={profile.npm}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-foreground text-background"
                >
                  View on npmjs.com
                  <ExternalLink className="w-3 h-3" />
                </a>
              </>
            )}
          </div>
        </div>
      )}

      {/* Animated Live npm README Reader Modal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {activePkg && (
              <motion.div
                key="npm-readme-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`${newsreader.variable} portfolio-theme fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-5 bg-black/45 dark:bg-black/75 backdrop-blur-sm`}
                role="dialog"
                aria-modal="true"
                aria-label={`${activePkg.name} README`}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setActivePkg(null);
                }}
              >
                <motion.div
                  key="npm-readme-dialog"
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="w-full h-[100dvh] sm:h-auto sm:max-h-[90vh] sm:max-w-3xl bg-background text-foreground sm:border border-border rounded-none sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col"
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-border bg-card shrink-0">
                    <div className="min-w-0">
                      <p className="portfolio-mono text-sm font-medium text-foreground truncate">
                        {activePkg.name}
                        {activePkg.version && (
                          <span className="ml-2 text-[11px] text-muted-foreground font-normal">
                            v{activePkg.version}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        Live README from registry.npmjs.org
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(getInstallCmd(pkgManager, activePkg.name));
                          setCopiedModalCmd(true);
                          setTimeout(() => setCopiedModalCmd(false), 1800);
                        }}
                        className="cursor-pointer hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-[11px] portfolio-mono text-foreground hover:border-brand transition-colors"
                      >
                        {copiedModalCmd ? (
                          <>
                            <Check className="w-3 h-3 text-brand" />
                            <span className="text-brand">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-muted-foreground" />
                            <span>{getInstallCmd(pkgManager, activePkg.name)}</span>
                          </>
                        )}
                      </button>

                      <a
                        href={activePkg.npmUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
                      >
                        <span>npm</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>

                      <button
                        type="button"
                        onClick={() => setActivePkg(null)}
                        className="cursor-pointer p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        aria-label="Close README preview"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* README Body */}
                  <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-9 sm:py-8">
                    <div className="mx-auto max-w-2xl">
                      {readmeLoading && (
                        <div className="py-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                          <Loader2 className="w-4 h-4 animate-spin text-brand" />
                          <span>Loading README from npm…</span>
                        </div>
                      )}

                      {!readmeLoading && readmeError && (
                        <div className="py-10 text-center">
                          <p className="text-sm text-muted-foreground">{readmeError}</p>
                          <a
                            href={activePkg.npmUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-foreground text-background"
                          >
                            View on npmjs.com
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}

                      {!readmeLoading && readme && <MarkdownRenderer content={readme} />}
                    </div>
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
