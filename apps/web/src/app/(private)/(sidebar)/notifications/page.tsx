"use client";

import React, { useState } from "react";
import { Bell, Activity, CheckCircle2, FileText, CheckSquare, HardDrive, ShieldCheck } from "lucide-react";
import { initialActivityLogs } from "@repo/db/seed";

export default function NotificationsPage() {
  const [logs, setLogs] = useState(initialActivityLogs);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Activity & Notifications Center
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Real-time audit log event stream across BTL Docs, BTL Drive, BTL Tasks, and BTL Products
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {logs.map((log: any) => (
          <div
            key={log.id}
            className="p-5 rounded-[22px] bg-card border border-border/40 hover:border-brand/40 transition-all flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-brand/10 text-brand">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-foreground">{log.userName}</span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-brand/10 text-brand border border-brand/20">
                    {log.action.replace("_", " ")}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-medium">{log.entityName}</p>
              </div>
            </div>
            <span className="text-xs text-muted-foreground font-mono">{log.timestamp.split("T")[0]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
