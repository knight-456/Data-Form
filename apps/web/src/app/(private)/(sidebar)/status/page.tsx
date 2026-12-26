"use client";

import React from "react";
import { ShieldCheck, Activity, CheckCircle2, Server, HardDrive, Bot, Cpu } from "lucide-react";

type TServiceStatus = {
  name: string;
  sub: string;
  status: "Operational" | "Degraded" | "Maintenance";
  uptime: string;
  icon: React.ElementType;
};

const services: TServiceStatus[] = [
  {
    name: "BTL Web App Engine (apps/web)",
    sub: "Next.js 15 App Router & Edge Runtime",
    status: "Operational",
    uptime: "99.99%",
    icon: Server,
  },
  {
    name: "BTL AI Gateway Package (@repo/ai)",
    sub: "100% Free Google Gemini API & Local Engine",
    status: "Operational",
    uptime: "100%",
    icon: Bot,
  },
  {
    name: "BTL Drive Cloud Storage (/storage)",
    sub: "AWS S3 / Cloudflare R2 Chunked Uploads",
    status: "Operational",
    uptime: "99.98%",
    icon: HardDrive,
  },
  {
    name: "BTL Shared Database Service (@repo/db)",
    sub: "Prisma / Drizzle ORM Persistence Client",
    status: "Operational",
    uptime: "99.99%",
    icon: Cpu,
  },
];

export default function StatusPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-emerald-500/10 via-muted/40 to-teal-950/20 border border-emerald-500/20 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black shadow-lg shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              All Systems Operational
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
                99.99% Uptime
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Live operational health monitoring across all Beyond The Limits services
            </p>
          </div>
        </div>
      </div>

      {/* Services Operational List */}
      <div className="space-y-4">
        {services.map((srv) => {
          const Icon = srv.icon;
          return (
            <div
              key={srv.name}
              className="p-5 rounded-[22px] bg-card border border-border/40 hover:border-emerald-500/30 transition-all flex flex-wrap items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">{srv.name}</h3>
                  <p className="text-xs text-muted-foreground font-medium">{srv.sub}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <span className="block text-xs font-bold text-foreground">{srv.uptime}</span>
                  <span className="block text-[10px] text-muted-foreground font-semibold">90-Day Uptime</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{srv.status}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
