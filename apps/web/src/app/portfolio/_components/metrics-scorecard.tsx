"use client";

import React from "react";
import { Zap, ShieldCheck, Cpu, Smartphone } from "lucide-react";
import { SpotlightCard } from "./spotlight-card";
import { panelClass, revealClass } from "../data";

const metrics = [
  {
    value: "<350ms",
    label: "App Cold-Start Latency",
    description:
      "Optimized React Native startup with eager bundle pre-loading and native initialization.",
    icon: Zap,
    color: "text-amber-500 dark:text-amber-400",
    border: "border-amber-500/20",
    bg: "bg-amber-500/10",
  },
  {
    value: "99.8%",
    label: "Crash-Free Sessions",
    description:
      "Production stability across shipped Play Store apps with WorkManager watchdogs & error boundaries.",
    icon: ShieldCheck,
    color: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/20",
    bg: "bg-emerald-500/10",
  },
  {
    value: "40%",
    label: "Memory Footprint Cut",
    description:
      "Reduced Redux overhead & GC pressure through normalized state and finite state machines.",
    icon: Cpu,
    color: "text-brand",
    border: "border-brand/20",
    bg: "bg-brand/10",
  },
  {
    value: "5+",
    label: "Production Ecosystems",
    description:
      "Shipped multi-tenant SaaS HRMS, biometric attendance apps, dental ERPs, and B2C commerce.",
    icon: Smartphone,
    color: "text-cyan-600 dark:text-cyan-400",
    border: "border-cyan-500/20",
    bg: "bg-cyan-500/10",
  },
];

export function MetricsScorecard() {
  return (
    <section
      aria-label="Engineering benchmarks"
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 relative z-10"
    >
      <div className="grid gap-4 grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((item, idx) => {
          const Icon = item.icon;
          return (
            <SpotlightCard
              key={item.label}
              spotlightColor="rgba(59, 130, 246, 0.14)"
              className={`${panelClass} ${revealClass} p-5 flex flex-col justify-between group`}
              style={{ transitionDelay: `${idx * 80}ms` }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className={`p-2.5 rounded-xl ${item.bg} ${item.color} border ${item.border} group-hover:scale-105 transition-transform duration-300`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground/80">
                    Benchmark
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-black tracking-tight text-foreground group-hover:text-brand transition-colors duration-300">
                  {item.value}
                </div>
                <h3 className="text-xs sm:text-[13px] font-bold text-foreground mt-1 mb-1.5">
                  {item.label}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground font-medium">
                  {item.description}
                </p>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
}
