"use client";

import React, { useState } from "react";
import { ArrowUpRight, Smartphone } from "lucide-react";
import { mobileApps, revealClass, TMobileApp } from "../data";
import { SectionHeading } from "./section-heading";
import { DeviceMockup } from "./device-mockup";

export function AppsSection() {
  const [selectedApp, setSelectedApp] = useState<TMobileApp | null>(null);

  return (
    <section
      id="apps"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 border-t border-border scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Selected Mobile Work"
        title="Apps live on Google Play"
        description="Three Android products I built from scratch—used daily by field sales reps, managers, and shoppers."
      />

      <div className="mt-10 divide-y divide-border border-y border-border">
        {mobileApps.map((app, index) => (
          <article
            key={app.packageName}
            className={`${revealClass} py-7 sm:py-8 group grid gap-5 md:grid-cols-[1fr_auto] md:items-start`}
            style={{ transitionDelay: `${index * 60}ms` }}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="portfolio-mono text-brand font-medium">
                  0{index + 1}
                </span>
                <span>{app.category}</span>
                <span className="text-border">·</span>
                <span className="portfolio-mono text-[11px] break-all">
                  {app.packageName}
                </span>
              </div>

              <h3 className="portfolio-serif mt-2 text-2xl sm:text-[1.75rem] font-normal tracking-[-0.015em] text-foreground group-hover:text-brand transition-colors">
                {app.name}
              </h3>

              <p className="mt-2.5 max-w-2xl text-[14.5px] leading-[1.65] text-muted-foreground">
                {app.description}
              </p>

              {/* Subtle inline stack tags */}
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                {app.tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-border" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Clean Right Actions */}
            <div className="flex flex-wrap md:flex-col items-center md:items-end gap-2.5 shrink-0 pt-1">
              <button
                type="button"
                onClick={() => setSelectedApp(app)}
                className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-card border border-border text-foreground hover:border-brand hover:text-brand transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5" />
                Preview screens
              </button>
              <a
                href={app.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Play Store
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <DeviceMockup app={selectedApp} onClose={() => setSelectedApp(null)} />
    </section>
  );
}
