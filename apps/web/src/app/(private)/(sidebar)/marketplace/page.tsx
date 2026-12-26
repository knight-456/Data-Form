"use client";

import React, { useState } from "react";
import { ShoppingBag, Sparkles, Check, Download, ExternalLink, ShieldCheck, Zap } from "lucide-react";

type TPlugin = {
  id: string;
  name: string;
  category: string;
  description: string;
  installed: boolean;
  version: string;
  author: string;
  gradient: string;
};

const initialPlugins: TPlugin[] = [
  {
    id: "plug-1",
    name: "Google Gemini AI RAG Gateway",
    category: "AI & LLM",
    description: "100% Free Gemini API integration with local BTL Intelligence Engine fallback.",
    installed: true,
    version: "v1.2.0",
    author: "BTL Core Team",
    gradient: "from-brand via-purple-600 to-indigo-600",
  },
  {
    id: "plug-2",
    name: "AWS S3 / Cloudflare R2 Connector",
    category: "Cloud Storage",
    description: "Chunked upload pipeline for BTL Drive with 100 GB storage quota visualizer.",
    installed: true,
    version: "v2.0.1",
    author: "BTL Infra",
    gradient: "from-emerald-600 to-teal-600",
  },
  {
    id: "plug-3",
    name: "GitHub Webhook & Commit Event Stream",
    category: "Developer Tools",
    description: "Real-time commit telemetry and automated PR review summaries.",
    installed: false,
    version: "v1.0.4",
    author: "Dev Ecosystem",
    gradient: "from-amber-600 to-orange-600",
  },
  {
    id: "plug-4",
    name: "Slack & Teams Real-Time Dispatcher",
    category: "Notifications",
    description: "Broadcast BTL Tasks and audit logs directly to Slack channels.",
    installed: false,
    version: "v1.1.0",
    author: "Integrations Hub",
    gradient: "from-rose-600 to-pink-600",
  },
];

export default function MarketplacePage() {
  const [plugins, setPlugins] = useState<TPlugin[]>(initialPlugins);

  const toggleInstall = (id: string) => {
    setPlugins((prev) =>
      prev.map((p) => (p.id === id ? { ...p, installed: !p.installed } : p))
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Extension Marketplace
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Monorepo Plugin Directory
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              1-click integrations, cloud connectors & AI copilot extension plugins
            </p>
          </div>
        </div>
      </div>

      {/* Plugins Directory Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plugins.map((plug) => (
          <div
            key={plug.id}
            className="p-5 rounded-[24px] bg-card border border-border/40 hover:border-brand/40 transition-all flex flex-col justify-between space-y-4 shadow-sm group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${plug.gradient} text-white font-black flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}>
                  <Zap className="w-5 h-5" />
                </div>
                <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-muted border border-border/40 text-muted-foreground">
                  {plug.version}
                </span>
              </div>

              <h3 className="text-xs font-bold text-foreground group-hover:text-brand transition-colors">
                {plug.name}
              </h3>
              <p className="text-[11px] text-muted-foreground font-medium mt-1 leading-relaxed">
                {plug.description}
              </p>
            </div>

            <div className="pt-3 border-t border-border/30 flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground font-semibold">By {plug.author}</span>
              <button
                type="button"
                onClick={() => toggleInstall(plug.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  plug.installed
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-brand text-primary-foreground hover:bg-brand/90"
                }`}
              >
                {plug.installed ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                <span>{plug.installed ? "Enabled" : "Install"}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
