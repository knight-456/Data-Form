"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  HardDrive,
  Cpu,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/btl/analytics")
      .then((res) => res.json())
      .then((d) => {
        if (d.success) setData(d);
      })
      .finally(() => setLoading(false));
  }, []);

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
            <span>Monthly Recurring Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-foreground">$18,450 / mo</div>
          <p className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +14.2% from last month
          </p>
        </div>

        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>Active Platform Users</span>
            <Users className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-black text-foreground">1,420 Users</div>
          <p className="text-[11px] text-brand font-bold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +120 new users this week
          </p>
        </div>

        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>BTL Drive Quota Used</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-foreground">42.5 GB</div>
          <p className="text-[11px] text-muted-foreground font-medium">42.5% of 100 GB tier</p>
        </div>

        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>AI Token Telemetry</span>
            <Cpu className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-foreground">1.24 M Tokens</div>
          <p className="text-[11px] text-purple-400 font-bold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> 100% Free Gemini Tier
          </p>
        </div>
      </div>

      {/* Revenue & Growth Chart */}
      <div className="p-6 rounded-[24px] bg-card border border-border/40 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-foreground">MRR Revenue & Active User Growth</h3>
            <p className="text-xs text-muted-foreground font-medium">6-month growth trajectory across all BTL products</p>
          </div>
          <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            +38.5% H1 Growth
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          {loading ? (
            <div className="h-full flex items-center justify-center text-xs font-bold text-muted-foreground animate-pulse">
              Loading chart telemetry...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.revenueData || []}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "16px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
