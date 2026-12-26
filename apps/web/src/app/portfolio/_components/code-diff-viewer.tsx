"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "./section-heading";
import { CodeBlock } from "./code-block";

type TDiffTab = {
  id: string;
  label: string;
  lang: string;
  beforeTitle: string;
  beforeCode: string;
  afterTitle: string;
  afterCode: string;
  outcome: string;
};

const diffTabs: TDiffTab[] = [
  {
    id: "location",
    label: "Background location",
    lang: "kotlin",
    beforeTitle: "Before — naive JS interval",
    beforeCode: `setInterval(() => {
  navigator.geolocation.getCurrentPosition((pos) => {
    fetch("/api/location", {
      method: "POST",
      body: JSON.stringify(pos),
    });
  });
}, 5000);`,
    afterTitle: "After — foreground service + watchdog",
    afterCode: `class LocationTrackingService : Service() {
  override fun onStartCommand(
    intent: Intent?, flags: Int, startId: Int
  ): Int {
    startForeground(NOTIFICATION_ID, createNotification())
    locationEngine.requestUpdates()
    return START_STICKY
  }
}`,
    outcome:
      "Stopped background tracking dropouts caused by Samsung and Xiaomi battery managers.",
  },
  {
    id: "state",
    label: "Offline state machine",
    lang: "typescript",
    beforeTitle: "Before — loose boolean flags",
    beforeCode: `if (isTracking && !isPaused && hasNetwork) {
  saveCheckIn(userData);
}
// Hard to trace when the app restarts mid-shift
// and easy to accidentally log duplicates.`,
    afterTitle: "After — explicit transitions + SQLite log",
    afterCode: `type State = "IDLE" | "PUNCHED_IN" | "BREAK" | "PUNCHED_OUT";

const transition = (curr: State, event: Event): State => {
  const next = FSMTable[curr][event];
  if (!next) throw new InvalidTransitionError();
  sqliteStore.saveStateLog(next);
  return next;
};`,
    outcome:
      "Eliminated duplicate attendance logs and restored active shifts cleanly after app kills.",
  },
  {
    id: "websockets",
    label: "Live dashboard updates",
    lang: "typescript",
    beforeTitle: "Before — polling every 3 seconds",
    beforeCode: `useEffect(() => {
  const timer = setInterval(() => {
    fetchActiveAttendance();
  }, 3000);
  return () => clearInterval(timer);
}, []);`,
    afterTitle: "After — WebSocket delta sync",
    afterCode: `wsClient.on("FIELD_WORKER_UPDATE", (event) => {
  dispatch(attendanceSlice.actions.updateWorker(event));
});`,
    outcome:
      "Cut repeated API payload traffic and made manager dashboards update in real time.",
  },
];

export function CodeDiffViewer() {
  const [activeTabId, setActiveTabId] = useState<string>("location");
  const activeTab = diffTabs.find((t) => t.id === activeTabId) || diffTabs[0];

  return (
    <section
      id="code-notes"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 border-t border-border scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Engineering Notes"
        title="How I clean up fragile code"
        description="A few small before-and-after snippets from real mobile and dashboard problems I've run into."
      />

      {/* Minimal underlined tabs with sliding layoutId indicator */}
      <div className="mt-8 flex items-center gap-6 border-b border-border overflow-x-auto no-scrollbar">
        {diffTabs.map((tab) => {
          const active = tab.id === activeTabId;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTabId(tab.id)}
              className={`relative cursor-pointer shrink-0 pb-3 text-sm font-medium transition-colors ${
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="code-diff-tab"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-brand"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Animated crossfade between syntax-highlighted snippets */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col min-w-0">
              <div className="px-4 py-2.5 border-b border-border bg-muted/50 flex items-center justify-between text-xs shrink-0">
                <span className="font-medium text-muted-foreground">
                  {activeTab.beforeTitle}
                </span>
                <span className="portfolio-mono text-[10px] text-rose-600 dark:text-rose-400">
                  fragile
                </span>
              </div>
              <CodeBlock
                code={activeTab.beforeCode}
                language={activeTab.id === "location" ? "javascript" : activeTab.lang}
                className="flex-1"
              />
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col min-w-0">
              <div className="px-4 py-2.5 border-b border-border bg-muted/50 flex items-center justify-between text-xs shrink-0">
                <span className="font-medium text-foreground">
                  {activeTab.afterTitle}
                </span>
                <span className="portfolio-mono text-[10px] text-brand">
                  production
                </span>
              </div>
              <CodeBlock
                code={activeTab.afterCode}
                language={activeTab.lang}
                className="flex-1"
              />
            </div>
          </div>

          <p className="mt-5 text-[14px] text-muted-foreground">
            <span className="font-medium text-foreground">Takeaway: </span>
            {activeTab.outcome}
          </p>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
