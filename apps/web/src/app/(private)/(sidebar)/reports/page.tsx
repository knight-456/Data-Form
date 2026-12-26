"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  HardDrive,
  Key,
  Calendar,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { btlApiFetch } from "@/lib/btl-api";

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

export default function ReportsPage() {
  const [summary, setSummary] = useState<TAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    btlApiFetch<{ success: true; summary: TAnalyticsSummary }>("/analytics")
      .then((d) => setSummary(d.summary))
      .catch((err) => console.error("[BTL Analytics Error]:", err))
      .finally(() => setLoading(false));
  }, []);

  const taskChartData = summary
    ? [
        { status: "To Do", count: summary.tasksByStatus.TODO },
        { status: "In Progress", count: summary.tasksByStatus.IN_PROGRESS },
        { status: "In Review", count: summary.tasksByStatus.IN_REVIEW },
        { status: "Completed", count: summary.tasksByStatus.COMPLETED },
      ]
    : [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Analytics Suite
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Business Intelligence
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Real-time MRR revenue growth, active workspace users & AI token telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-card border border-border/50 text-xs font-bold text-muted-foreground">
          <Calendar className="w-4 h-4 text-brand" />
          <span>H1 2026 Telemetry</span>
        </div>
      </div>

      {/* Analytics Scorecards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>Catalog Valuation</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-foreground">
            ${(summary?.catalogValue ?? 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            {summary?.productsCount ?? 0} products ({summary?.lowStockCount ?? 0} low stock)
          </p>
        </div>

        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>Workspace Members</span>
            <Users className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-black text-foreground">{summary?.usersCount ?? 0} Users</div>
          <p className="text-[11px] text-brand font-bold flex items-center gap-1">
            {summary?.documentsCount ?? 0} docs · {summary?.tasksCount ?? 0} tasks
          </p>
        </div>

        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>BTL Drive Quota Used</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-foreground">
            {((summary?.storage.usedBytes ?? 0) / (1024 * 1024)).toFixed(2)} MB
          </div>
          <p className="text-[11px] text-muted-foreground font-medium">
            {summary?.storage.percentage ?? 0}% of {summary?.storage.totalGb ?? 100} GB tier
          </p>
        </div>

        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>Active API Keys</span>
            <Key className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-foreground">
            {summary?.activeApiKeysCount ?? 0} Keys
          </div>
          <p className="text-[11px] text-purple-400 font-bold flex items-center gap-1">
            {summary?.calendarEventsCount ?? 0} scheduled events
          </p>
        </div>
      </div>

      {/* Tasks by Status Live Chart */}
      <div className="p-6 rounded-[24px] bg-card border border-border/40 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-foreground">Task Distribution by Status</h3>
            <p className="text-xs text-muted-foreground font-medium">Live counts aggregated from BTL API v1</p>
          </div>
          <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Live Telemetry
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          {loading ? (
            <div className="h-full flex items-center justify-center text-xs font-bold text-muted-foreground animate-pulse">
              Loading chart telemetry...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="status" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "16px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
