import React from "react";

export default function PortfolioLoading() {
  return (
    <div className="portfolio-theme min-h-screen px-5 sm:px-8">
      <div className="mx-auto max-w-5xl py-6 flex items-center justify-between border-b border-border">
        <div className="h-6 w-36 rounded bg-muted animate-pulse" />
        <div className="hidden lg:flex gap-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-4 w-14 rounded bg-muted animate-pulse" />
          ))}
        </div>
        <div className="h-8 w-20 rounded-full bg-muted animate-pulse" />
      </div>

      <div className="mx-auto max-w-5xl pt-16 grid gap-10 lg:grid-cols-[1.3fr_0.7fr] items-center">
        <div className="space-y-4">
          <div className="h-4 w-56 rounded bg-muted animate-pulse" />
          <div className="h-12 w-full rounded bg-muted animate-pulse" />
          <div className="h-12 w-4/5 rounded bg-muted animate-pulse" />
          <div className="h-5 w-full rounded bg-muted/70 animate-pulse mt-4" />
          <div className="h-5 w-3/4 rounded bg-muted/70 animate-pulse" />
        </div>
        <div className="h-80 w-full max-w-[300px] mx-auto rounded-2xl bg-muted animate-pulse" />
      </div>
    </div>
  );
}
