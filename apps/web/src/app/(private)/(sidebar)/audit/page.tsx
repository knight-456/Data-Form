"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Activity, Search } from "lucide-react";
import type { IActivityLog } from "@repo/db";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";

const ENTITIES = ["ALL", "TASK", "DOCUMENT", "PRODUCT", "FILE", "CALENDAR", "API_KEY", "TEAM"];

export default function AuditPage() {
  const [logs, setLogs] = useState<IActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  useEffect(() => {
    btlApiFetch<{ success: true; logs: IActivityLog[] }>("/activity")
      .then((res) => setLogs(res.logs))
      .catch((err) => toast.error(err instanceof BtlApiError ? err.message : "Failed to load audit log."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter((log) => {
    const matchesEntity = entityFilter === "ALL" || log.entity === entityFilter;
    const matchesQuery =
      !query.trim() ||
      log.entityName.toLowerCase().includes(query.toLowerCase()) ||
      log.userName.toLowerCase().includes(query.toLowerCase()) ||
      log.action.toLowerCase().includes(query.toLowerCase());
    return matchesEntity && matchesQuery;
  });

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Activity className="w-6 h-6 text-brand" />
            Audit Log
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Live organization-scoped security &amp; activity trail from /api/v1/activity.
          </p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search logs…"
            className="pl-9 pr-4 py-2 rounded-xl bg-card border border-border text-xs w-56"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {ENTITIES.map((ent) => (
          <button
            key={ent}
            type="button"
            onClick={() => setEntityFilter(ent)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              entityFilter === ent
                ? "bg-brand text-primary-foreground"
                : "bg-muted/60 text-muted-foreground hover:bg-muted"
            }`}
          >
            {ent}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-card border border-border/50 overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[640px]">
          <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Actor</th>
              <th className="p-4">Entity</th>
              <th className="p-4">Action</th>
              <th className="p-4">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground animate-pulse">
                  Loading audit logs…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                  No matching audit entries.
                </td>
              </tr>
            ) : (
              filtered.map((log) => (
                <tr key={log.id} className="hover:bg-muted/20">
                  <td className="p-4 text-muted-foreground font-mono">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="p-4 font-bold text-foreground">{log.userName}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full bg-brand/10 text-brand text-[10px] font-bold">
                      {log.entity}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-foreground">
                    {log.action.replace(/_/g, " ")}
                  </td>
                  <td className="p-4 text-muted-foreground">{log.entityName}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
