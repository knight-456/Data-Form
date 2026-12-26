"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { IActivityLog } from "@repo/db";
import { btlApiFetch } from "@/lib/btl-api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileText,
  HardDrive,
  CheckSquare,
  Package,
  ArrowUpRight,
  DollarSign,
  Key,
  Activity,
  AlertTriangle,
} from "lucide-react";

type TAnalyticsSummary = {
  usersCount: number;
  documentsCount: number;
  productsCount: number;
  lowStockCount: number;
  catalogValue: number;
  tasksCount: number;
  tasksByStatus: {
    TODO: number;
    IN_PROGRESS: number;
    IN_REVIEW: number;
    COMPLETED: number;
  };
  calendarEventsCount: number;
  storage: {
    usedBytes: number;
    usedGb: number;
    totalGb: number;
    percentage: number;
  };
  activeApiKeysCount: number;
};

const btlSuiteQuickLinks = [
  {
    name: "BTL Docs",
    desc: "Rich Text & AI Specs",
    href: "/documents",
    icon: FileText,
    badge: "AI Powered",
    color: "text-brand",
    bg: "bg-brand/10 border-brand/20",
  },
  {
    name: "BTL Drive",
    desc: "Cloud File Storage",
    href: "/storage",
    badge: "100 GB Quota",
    icon: HardDrive,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  {
    name: "BTL Tasks",
    desc: "Kanban & AI Tickets",
    href: "/tasks",
    badge: "Kanban Sync",
    icon: CheckSquare,
    color: "text-purple-400",
    bg: "bg-purple-500/10 border-purple-500/20",
  },
  {
    name: "BTL Products",
    desc: "SaaS Catalog & Inventory",
    href: "/product",
    badge: "License Sync",
    icon: Package,
    color: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
];

const DashboardPage = () => {
  const [summary, setSummary] = useState<TAnalyticsSummary | null>(null);
  const [logs, setLogs] = useState<IActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      btlApiFetch<{ success: true; summary: TAnalyticsSummary }>("/analytics"),
      btlApiFetch<{ success: true; logs: IActivityLog[] }>("/activity"),
    ])
      .then(([analyticsRes, activityRes]) => {
        setSummary(analyticsRes.summary);
        setLogs(activityRes.logs.slice(0, 8));
      })
      .catch((err) => console.error("[BTL Dashboard Error]:", err))
      .finally(() => setLoading(false));
  }, []);

  const openTasksCount = summary
    ? summary.tasksByStatus.TODO +
      summary.tasksByStatus.IN_PROGRESS +
      summary.tasksByStatus.IN_REVIEW
    : 0;

  return (
    <div className="flex-1 space-y-6 p-6 sm:p-8 pt-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Beyond The Limits Operations Dashboard
          </h2>
          <p className="text-xs font-medium text-muted-foreground mt-1">
            Live workspace metrics across BTL Docs, Drive, Tasks, Products, and API keys.
          </p>
        </div>
        <Link
          href="/reports"
          className="px-4 py-2 rounded-xl bg-brand text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 hover:bg-brand/90 transition-colors"
        >
          <span>Full Reports</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* BTL Suite Quick Links */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {btlSuiteQuickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className="p-5 rounded-[22px] bg-card border border-border/40 hover:border-brand/40 transition-all shadow-sm flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2.5 rounded-xl border ${item.bg} ${item.color} group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-muted border border-border/40 text-muted-foreground">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-brand transition-colors flex items-center gap-1">
                  <span>{item.name}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-muted-foreground font-medium mt-1">{item.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Live KPI Scorecards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-[22px] border border-border/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground">Catalog Valuation</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-foreground">
              {loading ? "…" : `$${(summary?.catalogValue ?? 0).toLocaleString()}`}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
              {(summary?.lowStockCount ?? 0) > 0 && (
                <AlertTriangle className="w-3 h-3 text-amber-500" />
              )}
              {summary?.productsCount ?? 0} products · {summary?.lowStockCount ?? 0} low/out of stock
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-[22px] border border-border/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground">Open Tasks</CardTitle>
            <CheckSquare className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-foreground">
              {loading ? "…" : openTasksCount}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {summary?.tasksByStatus.COMPLETED ?? 0} completed of {summary?.tasksCount ?? 0} total
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-[22px] border border-border/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground">Documents & Drive</CardTitle>
            <FileText className="h-4 w-4 text-brand" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-foreground">
              {loading ? "…" : `${summary?.documentsCount ?? 0} Docs`}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {((summary?.storage.usedBytes ?? 0) / (1024 * 1024)).toFixed(2)} MB stored ({summary?.storage.percentage ?? 0}%)
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-[22px] border border-border/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground">Active API Keys</CardTitle>
            <Key className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-foreground">
              {loading ? "…" : summary?.activeApiKeysCount ?? 0}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {summary?.calendarEventsCount ?? 0} scheduled events · {summary?.usersCount ?? 0} members
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Task Pipeline & Live Activity */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 rounded-[24px] border border-border/40">
          <CardHeader>
            <CardTitle>Task Pipeline Breakdown</CardTitle>
            <CardDescription>Live ticket counts across all 4 Kanban columns.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "To Do", count: summary?.tasksByStatus.TODO ?? 0, color: "bg-amber-500" },
              { label: "In Progress", count: summary?.tasksByStatus.IN_PROGRESS ?? 0, color: "bg-brand" },
              { label: "In Review", count: summary?.tasksByStatus.IN_REVIEW ?? 0, color: "bg-purple-500" },
              { label: "Completed", count: summary?.tasksByStatus.COMPLETED ?? 0, color: "bg-emerald-500" },
            ].map((row) => {
              const total = Math.max(1, summary?.tasksCount ?? 0);
              const pct = Math.round((row.count / total) * 100);
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-foreground">{row.label}</span>
                    <span className="text-muted-foreground">
                      {row.count} ({summary?.tasksCount ? pct : 0}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.color}`}
                      style={{ width: `${summary?.tasksCount ? pct : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="col-span-3 rounded-[24px] border border-border/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest audit events from your workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-xs text-muted-foreground animate-pulse">Loading activity…</p>
            ) : logs.length === 0 ? (
              <p className="text-xs text-muted-foreground">No recent activity recorded yet.</p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-muted/40 border border-border/30 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-foreground">{log.userName}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      <strong className="text-brand font-semibold">{log.action.replace(/_/g, " ")}</strong>:{" "}
                      {log.entityName}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
