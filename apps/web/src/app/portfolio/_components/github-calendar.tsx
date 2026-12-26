"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { ExternalLink, GitFork, RefreshCw, Star } from "lucide-react";
import type { TContributionDay, TGitHubRepo } from "@/app/api/github/route";
import { profile } from "../data";

type TGitHubResponse = {
  success: boolean;
  username: string;
  profileUrl: string;
  profile: {
    login: string;
    publicRepos: number;
    followers: number;
    profileUrl: string;
  };
  totalContributions: number;
  days: TContributionDay[];
  repos: TGitHubRepo[];
};

const levelBg: Record<number, string> = {
  0: "bg-muted border-border/60",
  1: "bg-[#c7e6de] dark:bg-[#194038] border-transparent",
  2: "bg-[#81cbb9] dark:bg-[#226658] border-transparent",
  3: "bg-[#2f9782] dark:bg-[#319782] border-transparent",
  4: "bg-[#0f6b5c] dark:bg-[#52cbb2] border-transparent",
};

function formatDayLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function GithubCalendar() {
  const [data, setData] = useState<TGitHubResponse | null>(null);
  const [status, setStatus] = useState<"loading" | "live" | "error">("loading");
  const [hovered, setHovered] = useState<TContributionDay | null>(null);

  const loadGithub = useCallback(async (forceFresh = false) => {
    setStatus("loading");
    try {
      const res = await fetch(
        forceFresh ? "/api/github?fresh=1" : "/api/github",
        forceFresh ? { cache: "no-store" } : undefined
      );
      if (!res.ok) throw new Error("GitHub fetch failed");
      const json: TGitHubResponse = await res.json();
      if (json.success) {
        setData(json);
        setStatus("live");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadGithub(false);
  }, [loadGithub]);

  const weeks = useMemo(() => {
    const days = data?.days || [];
    const grouped: TContributionDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      grouped.push(days.slice(i, i + 7));
    }
    return grouped;
  }, [data?.days]);

  const monthLabels = useMemo(() => {
    const labels: { label: string; colIndex: number }[] = [];
    let prevMonth = -1;
    weeks.forEach((week, colIndex) => {
      const mid = week[3] || week[0];
      if (!mid) return;
      const month = new Date(`${mid.date}T00:00:00`).getMonth();
      if (month !== prevMonth) {
        labels.push({
          label: new Date(`${mid.date}T00:00:00`).toLocaleString("en-US", {
            month: "short",
          }),
          colIndex,
        });
        prevMonth = month;
      }
    });
    return labels.filter((lbl, idx) =>
      idx === 0 ? true : lbl.colIndex - labels[idx - 1].colIndex > 2
    );
  }, [weeks]);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border/80">
        <div>
          <p className="portfolio-mono text-[11px] uppercase tracking-[0.14em] text-brand">
            GitHub Activity · @{profile.githubUsername}
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {status === "live" && data ? (
              <>
                <span className="portfolio-serif text-xl text-foreground mr-1.5">
                  {data.totalContributions.toLocaleString()}
                </span>
                public contributions in the past year
                {data.profile.publicRepos > 0
                  ? ` · ${data.profile.publicRepos} public repositories`
                  : ""}
              </>
            ) : status === "loading" ? (
              "Loading live activity from GitHub…"
            ) : (
              "Could not reach GitHub right now."
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadGithub(true)}
            disabled={status === "loading"}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors disabled:opacity-60"
            title="Refresh GitHub activity"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${status === "loading" ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-brand hover:underline underline-offset-4 whitespace-nowrap"
          >
            GitHub <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Real Contribution Grid */}
      {status === "loading" && !data && (
        <div className="mt-5 h-28 rounded-xl bg-muted/60 animate-pulse" />
      )}

      {weeks.length > 0 && (
        <div className="mt-5">
          <div className="overflow-x-auto no-scrollbar pb-2">
            <div className="min-w-[660px] flex flex-col gap-1.5">
              {/* Month labels */}
              <div className="relative h-4 portfolio-mono text-[10px] text-muted-foreground">
                {monthLabels.map((m) => (
                  <span
                    key={`${m.label}-${m.colIndex}`}
                    style={{ left: `${m.colIndex * 13}px` }}
                    className="absolute top-0"
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              {/* Weeks */}
              <div className="flex gap-[3px]">
                {weeks.map((week, ci) => (
                  <div key={ci} className="flex flex-col gap-[3px]">
                    {week.map((day) => (
                      <button
                        key={day.date}
                        type="button"
                        onMouseEnter={() => setHovered(day)}
                        onFocus={() => setHovered(day)}
                        onMouseLeave={() => setHovered(null)}
                        aria-label={`${day.count} contributions on ${formatDayLabel(day.date)}`}
                        className={`w-[10px] h-[10px] rounded-[2px] border transition-transform hover:scale-125 focus:scale-125 focus:outline-none ${
                          levelBg[day.level] || levelBg[0]
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Caption / Hover readout & legend */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted-foreground">
            <span className="portfolio-mono min-h-[16px]">
              {hovered
                ? `${hovered.count} ${
                    hovered.count === 1 ? "contribution" : "contributions"
                  } on ${formatDayLabel(hovered.date)}`
                : "Hover any square to inspect daily activity · live from github.com"}
            </span>
            <div className="flex items-center gap-1">
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className={`w-[10px] h-[10px] rounded-[2px] border ${levelBg[lvl]}`}
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>
      )}

      {/* Recent Public Repos */}
      {data && data.repos.length > 0 && (
        <div className="mt-6 pt-5 border-t border-border/80">
          <p className="portfolio-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-3.5">
            Recently active public repositories
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.repos.map((repo) => (
              <motion.a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -1 }}
                transition={{ duration: 0.16 }}
                className="group rounded-xl border border-border bg-background/60 hover:border-brand/50 p-3.5 transition-colors min-w-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="portfolio-mono text-xs font-medium text-foreground group-hover:text-brand truncate">
                    {repo.name}
                  </p>
                  <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-brand shrink-0 mt-0.5" />
                </div>
                {repo.description && (
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                    {repo.description}
                  </p>
                )}
                <div className="mt-2.5 flex items-center gap-3 text-[11px] text-muted-foreground portfolio-mono">
                  {repo.language && <span>{repo.language}</span>}
                  {repo.stars > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3 h-3" /> {repo.stars}
                    </span>
                  )}
                  {repo.forks > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="w-3 h-3" /> {repo.forks}
                    </span>
                  )}
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
