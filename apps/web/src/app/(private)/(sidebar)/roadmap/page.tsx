"use client";

import React, { useState } from "react";
import { Compass, ThumbsUp, Sparkles, CheckCircle2, Clock } from "lucide-react";

type TRoadmapItem = {
  id: string;
  title: string;
  description: string;
  status: "UNDER_CONSIDERATION" | "IN_DEVELOPMENT" | "SHIPPED";
  category: string;
  votes: number;
};

const initialItems: TRoadmapItem[] = [
  {
    id: "road-1",
    title: "100% Free Google Gemini AI Copilot (@repo/ai)",
    description: "Multi-tenant streaming AI assistant for BTL Docs, BTL Drive, and BTL Tasks.",
    status: "SHIPPED",
    category: "AI Gateway",
    votes: 142,
  },
  {
    id: "road-2",
    title: "BTL Drive Cloud File Storage Suite (/storage)",
    description: "100 GB Cloud storage quota, Drag & Drop upload, Preview drawer & Share links.",
    status: "SHIPPED",
    category: "Cloud Infrastructure",
    votes: 128,
  },
  {
    id: "road-3",
    title: "Real-Time WebSocket Sync Engine for BTL Docs",
    description: "Live collaborative multi-user editing with cursor position synchronization.",
    status: "IN_DEVELOPMENT",
    category: "Real-time Protocol",
    votes: 95,
  },
  {
    id: "road-4",
    title: "BTL Mobile App Native Push Notifications",
    description: "Expo Push Notification server for critical task ticket updates.",
    status: "UNDER_CONSIDERATION",
    category: "Mobile",
    votes: 64,
  },
];

export default function RoadmapPage() {
  const [items, setItems] = useState<TRoadmapItem[]>(initialItems);

  const handleUpvote = (id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, votes: it.votes + 1 } : it))
    );
  };

  const columns = [
    { id: "UNDER_CONSIDERATION", title: "Under Consideration", color: "text-amber-400" },
    { id: "IN_DEVELOPMENT", title: "In Development", color: "text-brand" },
    { id: "SHIPPED", title: "Shipped & Live", color: "text-emerald-400" },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Interactive Product Roadmap
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Community Voting
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Strategic feature pipeline — upvote requested engineering capabilities
            </p>
          </div>
        </div>
      </div>

      {/* 3-Column Roadmap Kanban */}
      <div className="grid gap-4 md:grid-cols-3">
        {columns.map((col) => {
          const colItems = items.filter((it) => it.status === col.id);
          return (
            <div key={col.id} className="p-4 rounded-[24px] bg-card/60 border border-border/40 space-y-4">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/40 border border-border/30">
                <span className={`text-xs font-bold ${col.color}`}>{col.title}</span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-background text-muted-foreground">
                  {colItems.length}
                </span>
              </div>

              <div className="space-y-3">
                {colItems.map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl bg-card border border-border/40 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-brand/10 text-brand border border-brand/20">
                        {item.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpvote(item.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-muted/60 hover:bg-brand hover:text-white text-[11px] font-bold text-muted-foreground transition-all cursor-pointer"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>{item.votes}</span>
                      </button>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-foreground">{item.title}</h4>
                      <p className="text-[11px] text-muted-foreground font-medium mt-1">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
