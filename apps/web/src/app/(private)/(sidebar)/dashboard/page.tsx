"use client";

import React from "react";
import Link from "next/link";
import { dashboardStats } from "./data";
import DashboardStatCard from "./_components/card/DashboardStatCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardOverview } from "@/components/dashboard/overview";
import { RecentSales } from "@/components/dashboard/recent-sales";
import {
  FileText,
  HardDrive,
  CheckSquare,
  Package,
  Bot,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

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
  return (
    <div className="flex-1 space-y-6 p-6 sm:p-8 pt-6 max-w-7xl mx-auto">
      {/* Header & Vision */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground flex items-center gap-2">
            Beyond The Limits Operations Dashboard
          </h2>
          <p className="text-xs font-medium text-muted-foreground mt-1">
            Unified product suite portal — manage SaaS apps, docs, drive storage, tasks, and 100% free AI copilot.
          </p>
        </div>
      </div>

      {/* BTL Suite Quick Action Apps */}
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

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Object.keys(dashboardStats).map((item, idx) => (
          <DashboardStatCard
            key={idx}
            statItem={dashboardStats[item as keyof typeof dashboardStats]}
          />
        ))}
      </div>

      {/* Charts & Analytics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 rounded-[24px] border border-border/40">
          <CardHeader>
            <CardTitle>Platform Overview</CardTitle>
            <CardDescription>
              Monthly revenue and active license breakdown across shipped SaaS apps.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <DashboardOverview />
          </CardContent>
        </Card>
        <Card className="col-span-3 rounded-[24px] border border-border/40">
          <CardHeader>
            <CardTitle>Recent License Sales</CardTitle>
            <CardDescription>You made 265 sales this month.</CardDescription>
          </CardHeader>
          <CardContent>
            <RecentSales />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
