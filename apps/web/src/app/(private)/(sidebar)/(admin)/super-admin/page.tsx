"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ShieldAlert,
  Building2,
  Users,
  Cpu,
  HardDrive,
  IndianRupee,
  Search,
  Ban,
  CheckCircle2,
} from "lucide-react";
import type { IAdminOrgSummary, IGlobalAdminOverview } from "@repo/db/schema";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function SuperAdminPage() {
  const [overview, setOverview] = useState<IGlobalAdminOverview | null>(null);
  const [orgs, setOrgs] = useState<IAdminOrgSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [query, setQuery] = useState("");

  const loadData = async () => {
    setLoading(true);
    setForbidden(false);
    try {
      const [ovRes, orgsRes] = await Promise.all([
        btlApiFetch<{ success: true; overview: IGlobalAdminOverview }>("/admin/overview"),
        btlApiFetch<{ success: true; organizations: IAdminOrgSummary[] }>("/admin/organizations"),
      ]);
      setOverview(ovRes.overview);
      setOrgs(orgsRes.organizations);
    } catch (err) {
      if (err instanceof BtlApiError && err.status === 403) {
        setForbidden(true);
      } else {
        toast.error(err instanceof BtlApiError ? err.message : "Failed to load platform console.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleSuspend = async (org: IAdminOrgSummary) => {
    const nextSuspended = !org.suspendedAt;
    const actionLabel = nextSuspended ? "suspend" : "reactivate";
    if (!window.confirm(`Are you sure you want to ${actionLabel} "${org.name}"?`)) return;

    try {
      const res = await btlApiFetch<{ success: true; organization: IAdminOrgSummary }>(
        `/admin/organizations/${org.id}/suspend`,
        {
          method: "PATCH",
          body: JSON.stringify({ suspended: nextSuspended }),
        }
      );
      setOrgs((prev) => prev.map((o) => (o.id === org.id ? res.organization : o)));
      toast.success(`Organization ${nextSuspended ? "suspended" : "reactivated"}`);
      loadData();
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Action failed.");
    }
  };

  if (forbidden) {
    return (
      <div className="p-10 max-w-xl mx-auto text-center space-y-4">
        <ShieldAlert className="w-12 h-12 mx-auto text-rose-500" />
        <h1 className="text-2xl font-bold text-foreground">Super-Admin Access Required</h1>
        <p className="text-sm text-muted-foreground">
          This console is restricted to platform operators listed in{" "}
          <code>SUPER_ADMIN_EMAILS</code>.
        </p>
      </div>
    );
  }

  const filteredOrgs = orgs.filter(
    (o) =>
      !query.trim() ||
      o.name.toLowerCase().includes(query.toLowerCase()) ||
      o.slug.toLowerCase().includes(query.toLowerCase()) ||
      o.id.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-rose-500/10 via-brand/10 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-lg shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Platform Super-Admin Console
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Cross-organization tenant controls, global MRR, AI token telemetry &amp; suspensions
            </p>
          </div>
        </div>
      </div>

      {/* Global Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="p-5 rounded-2xl bg-card border border-border/50 space-y-1">
          <span className="text-xs text-muted-foreground font-bold flex items-center justify-between">
            Global MRR <IndianRupee className="w-4 h-4 text-emerald-500" />
          </span>
          <div className="text-2xl font-black text-foreground">
            {loading ? "…" : `₹${(overview?.globalMrrInr ?? 0).toLocaleString()}`}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border/50 space-y-1">
          <span className="text-xs text-muted-foreground font-bold flex items-center justify-between">
            Tenants <Building2 className="w-4 h-4 text-brand" />
          </span>
          <div className="text-2xl font-black text-foreground">
            {loading ? "…" : overview?.totalOrganizations ?? 0}
          </div>
          <p className="text-[11px] text-muted-foreground">
            {overview?.suspendedOrganizations ?? 0} suspended
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border/50 space-y-1">
          <span className="text-xs text-muted-foreground font-bold flex items-center justify-between">
            Total Users <Users className="w-4 h-4 text-purple-500" />
          </span>
          <div className="text-2xl font-black text-foreground">
            {loading ? "…" : overview?.totalUsers ?? 0}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border/50 space-y-1">
          <span className="text-xs text-muted-foreground font-bold flex items-center justify-between">
            AI Tokens <Cpu className="w-4 h-4 text-amber-500" />
          </span>
          <div className="text-2xl font-black text-foreground">
            {loading ? "…" : (overview?.totalAiTokens ?? 0).toLocaleString()}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border/50 space-y-1">
          <span className="text-xs text-muted-foreground font-bold flex items-center justify-between">
            Global Storage <HardDrive className="w-4 h-4 text-sky-500" />
          </span>
          <div className="text-2xl font-black text-foreground">
            {loading ? "…" : formatBytes(overview?.totalStorageBytes ?? 0)}
          </div>
        </div>
      </div>

      {/* Tenant Directory */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-foreground">All Organizations ({filteredOrgs.length})</h2>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tenant name or slug…"
              className="pl-9 pr-4 py-2 rounded-xl bg-card border border-border text-xs w-64"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-card border border-border/50 overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
              <tr>
                <th className="p-4">Organization</th>
                <th className="p-4">Plan</th>
                <th className="p-4">Members</th>
                <th className="p-4">Docs / Tasks</th>
                <th className="p-4">AI Tokens</th>
                <th className="p-4">MRR</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground animate-pulse">
                    Loading tenants…
                  </td>
                </tr>
              ) : (
                filteredOrgs.map((org) => (
                  <tr key={org.id} className="hover:bg-muted/20">
                    <td className="p-4">
                      <div className="font-bold text-foreground">{org.name}</div>
                      <div className="text-[11px] font-mono text-muted-foreground">{org.slug}</div>
                    </td>
                    <td className="p-4 font-extrabold text-brand">{org.plan}</td>
                    <td className="p-4">{org.membersCount}</td>
                    <td className="p-4">
                      {org.documentsCount} / {org.tasksCount}
                    </td>
                    <td className="p-4 font-mono">{org.aiTokens.toLocaleString()}</td>
                    <td className="p-4 font-bold">₹{org.monthlyRevenueInr.toLocaleString()}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          org.suspendedAt
                            ? "bg-rose-500/10 text-rose-500"
                            : "bg-emerald-500/10 text-emerald-500"
                        }`}
                      >
                        {org.suspendedAt ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSuspend(org)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          org.suspendedAt
                            ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                            : "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                        }`}
                      >
                        {org.suspendedAt ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Restore
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5" /> Suspend
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
