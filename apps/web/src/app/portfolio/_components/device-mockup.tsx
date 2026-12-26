"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Smartphone,
  ExternalLink,
  Layers,
  Check,
  Wifi,
  Battery,
  RefreshCw,
} from "lucide-react";
import { TMobileApp } from "../data";
import { newsreader } from "../fonts";

interface DeviceMockupProps {
  app: TMobileApp | null;
  onClose: () => void;
}

export function DeviceMockup({ app, onClose }: DeviceMockupProps) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"demo" | "specs" | "arch">("demo");
  const [activeScreenIndex, setActiveScreenIndex] = useState(0);
  const [simulatedState, setSimulatedState] = useState<
    Record<string, string | number | boolean>
  >(app?.screens[0]?.simulatedState || {});
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!app) {
      document.body.style.overflow = "";
      return;
    }
    setActiveTab("demo");
    setActiveScreenIndex(0);
    setSimulatedState(app.screens[0]?.simulatedState || {});
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [app, onClose]);

  const currentScreen = app ? app.screens[activeScreenIndex] || app.screens[0] : null;

  const handleTriggerAction = () => {
    if (!app) return;
    setIsSimulating(true);
    setTimeout(() => {
      if (app.packageName.includes("attendance")) {
        setSimulatedState((prev) => ({
          ...prev,
          geofenceMatch: true,
          faceVerified: true,
          punchTime: new Date().toLocaleTimeString(),
          syncStatus: "Synced",
        }));
      } else if (app.packageName.includes("ops")) {
        setSimulatedState((prev) => ({
          ...prev,
          leadCount: Number(prev.leadCount || 42) + 1,
          status: "Checked-in",
          unassigned: Math.max(0, Number(prev.unassigned || 3) - 1),
        }));
      } else {
        setSimulatedState((prev) => ({
          ...prev,
          cartCount: Number(prev.cartCount || 2) + 1,
          status: "Order confirmed",
        }));
      }
      setIsSimulating(false);
    }, 350);
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {app && currentScreen && (
        <motion.div
          key="app-preview-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`${newsreader.variable} portfolio-theme fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4 bg-black/45 dark:bg-black/75 backdrop-blur-sm`}
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${app.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="app-preview-dialog"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="w-full h-[100dvh] sm:h-auto sm:max-h-[90vh] max-w-4xl bg-background text-foreground sm:border border-border rounded-none sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
          >
            {/* Left: Calm Phone Preview */}
            <div className="w-full md:w-[330px] bg-muted/60 p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-border shrink-0">
              <div className="w-[248px] h-[440px] sm:h-[470px] bg-[#181715] rounded-[34px] border-[8px] border-[#2c2925] shadow-xl flex flex-col overflow-hidden select-none">
                <div className="h-7 px-5 flex items-center justify-between text-[10px] portfolio-mono text-stone-300 bg-[#1f1d1a] shrink-0">
                  <span>9:41</span>
                  <div className="flex items-center gap-1.5">
                    <Wifi className="w-3 h-3" />
                    <Battery className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="flex-1 bg-[#1c1a17] text-stone-100 p-4 flex flex-col justify-between overflow-y-auto">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentScreen.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                    >
                      <div className="flex items-center gap-2.5 pb-3 border-b border-stone-800">
                        <div className="w-7 h-7 rounded-lg bg-[#0f6b5c] text-white text-xs font-semibold flex items-center justify-center">
                          {app.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white truncate">
                            {app.name.split(" - ")[0]}
                          </p>
                          <p className="text-[10px] text-stone-400 truncate">
                            {app.category}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3.5 portfolio-mono text-[10px] uppercase tracking-wider text-[#45b8a0]">
                        {currentScreen.title}
                      </p>
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-stone-300">
                        {currentScreen.description}
                      </p>

                      <div className="mt-4 rounded-xl bg-black/35 border border-stone-800 p-3 space-y-1.5 portfolio-mono text-[10.5px]">
                        {Object.entries(simulatedState).map(([key, val]) => (
                          <div
                            key={key}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="text-stone-400">{key}</span>
                            <span className="text-[#45b8a0] font-medium truncate">
                              {String(val)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleTriggerAction}
                    disabled={isSimulating}
                    className="mt-4 w-full cursor-pointer py-2.5 rounded-xl bg-[#0f6b5c] hover:bg-[#138270] text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isSimulating ? "animate-spin" : ""}`}
                    />
                    {isSimulating ? "Updating…" : "Simulate action"}
                  </motion.button>
                </div>

                <div className="h-5 bg-[#181715] flex items-center justify-center shrink-0">
                  <div className="w-20 h-1 rounded-full bg-stone-600" />
                </div>
              </div>
            </div>

            {/* Right: App Notes */}
            <div className="flex-1 p-5 sm:p-8 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="portfolio-mono text-[11px] uppercase tracking-[0.12em] text-brand">
                      {app.category}
                    </p>
                    <h3 className="portfolio-serif mt-1.5 text-2xl sm:text-[1.9rem] font-normal text-foreground leading-tight">
                      {app.name}
                    </h3>
                    <p className="portfolio-mono text-xs text-muted-foreground mt-1 break-all">
                      {app.packageName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    aria-label="Close app preview"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="mt-4 text-sm leading-[1.65] text-muted-foreground">
                  {app.description}
                </p>

                {/* Underlined tabs with sliding layoutId indicator */}
                <div className="mt-6 flex items-center gap-5 border-b border-border text-xs sm:text-[13px]">
                  {[
                    { id: "demo" as const, label: "Screens", icon: Smartphone },
                    { id: "arch" as const, label: "Architecture", icon: Layers },
                  ].map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative cursor-pointer pb-2.5 font-medium inline-flex items-center gap-1.5 transition-colors ${
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <tab.icon className="w-3.5 h-3.5" />
                        {tab.label}
                        {active && (
                          <motion.span
                            layoutId="app-preview-tab"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="absolute inset-x-0 bottom-0 h-[2px] bg-brand"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5">
                  <AnimatePresence mode="wait">
                    {activeTab === "demo" ? (
                      <motion.div
                        key="demo-tab"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="divide-y divide-border border-b border-border"
                      >
                        {app.screens.map((screen, idx) => (
                          <button
                            key={screen.id}
                            type="button"
                            onClick={() => {
                              setActiveScreenIndex(idx);
                              setSimulatedState(screen.simulatedState);
                            }}
                            className="w-full cursor-pointer py-3.5 text-left flex items-start justify-between gap-3 group"
                          >
                            <div>
                              <p
                                className={`text-sm font-medium ${
                                  activeScreenIndex === idx
                                    ? "text-brand"
                                    : "text-foreground group-hover:text-brand"
                                }`}
                              >
                                {screen.title}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                                {screen.description}
                              </p>
                            </div>
                            {activeScreenIndex === idx && (
                              <Check className="w-4 h-4 text-brand mt-0.5 shrink-0" />
                            )}
                          </button>
                        ))}
                      </motion.div>
                    ) : (
                      <motion.ul
                        key="arch-tab"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="space-y-2.5"
                      >
                        {app.architecture.map((item) => (
                          <li
                            key={item}
                            className="flex gap-3 text-sm text-muted-foreground leading-relaxed"
                          >
                            <span className="mt-2.5 w-1.5 h-[1.5px] bg-brand shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  {app.tags.slice(0, 4).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <a
                  href={app.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors shrink-0"
                >
                  Open on Play Store
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
