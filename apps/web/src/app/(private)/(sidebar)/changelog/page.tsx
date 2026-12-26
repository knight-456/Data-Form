"use client";

import React from "react";
import { History, Sparkles, ShieldCheck, CheckCircle2, Tag, Calendar } from "lucide-react";

type TRelease = {
  version: string;
  date: string;
  badge: "Major Release" | "Feature Patch" | "Security Patch";
  changes: string[];
};

const releases: TRelease[] = [
  {
    version: "v2.5.0",
    date: "July 27, 2026",
    badge: "Major Release",
    changes: [
      "✨ Built @repo/ai Package: 100% Free Google Gemini 1.5 Flash API + Local Intelligence Engine.",
      "☁️ Built BTL Drive Suite (/storage): 100 GB quota meter, Drag & Drop upload modal, in-browser preview drawer.",
      "📄 Built BTL Docs Suite (/documents): Rich Text Editor with inline AI actions (Auto-Summarize, Fix Grammar).",
      "📋 Built BTL Tasks Kanban (/tasks): 4-column drag board + AI Task Ticket Generator.",
      "📦 Built BTL Products Suite (/product): Inventory catalog dashboard with stock alerts.",
      "🩵 Google-Style 9-Dot App Switcher Dropdown integrated into sticky header bar.",
      "📱 Added apps/mobile React Native Expo package consuming shared @repo/ai and @repo/db.",
    ],
  },
  {
    version: "v2.4.0",
    date: "July 25, 2026",
    badge: "Feature Patch",
    changes: [
      "📊 Added Verified Metrics & Impact Scorecard (<350ms Cold-Start, 99.8% Crash-Free).",
      "💻 Built Architectural Code & Diff Viewer (Before vs. Senior Architecture).",
      "🎠 Built 3-Card Testimonials Infinite Sliding Loop with zero empty gaps.",
      "🧭 Added Scroll Reading Progress Indicator & Floating Back-to-Top Pill.",
      "📅 Added Book 15-Min Intro Chat Quick Connect Modal.",
    ],
  },
  {
    version: "v2.3.0",
    date: "July 20, 2026",
    badge: "Security Patch",
    changes: [
      "🛡️ Integrated Cobalt Dark Blue dynamic CSS variable theme overrides.",
      "⚡ Optimized particle background Animation Frame calls (cached brand colors).",
      "📱 Added size props to hero avatar Image component.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Product Changelog
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Release Timeline
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Official version release history, feature updates, and engineering patches
            </p>
          </div>
        </div>
      </div>

      {/* Version Release Timeline */}
      <div className="space-y-6 relative before:absolute before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-border/40 pl-8">
        {releases.map((rel) => (
          <div key={rel.version} className="relative space-y-3">
            <div className="absolute -left-10 top-1 w-5 h-5 rounded-full bg-brand border-4 border-background shadow-md" />
            <div className="p-6 rounded-[24px] bg-card border border-border/40 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-black text-foreground">{rel.version}</span>
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-brand/10 text-brand border border-brand/20">
                    {rel.badge}
                  </span>
                </div>
                <span className="text-xs font-mono text-muted-foreground">{rel.date}</span>
              </div>

              <ul className="space-y-2 text-xs font-medium text-muted-foreground">
                {rel.changes.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
