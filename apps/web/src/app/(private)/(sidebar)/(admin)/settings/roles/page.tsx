"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { KeyRound } from "lucide-react";
import type { IUser, TUserRole } from "@repo/db/schema";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";
import { useAuth } from "@/provider/auth.provider";

const MATRIX = [
  { role: "ADMIN", perms: "Read, Write, Delete, Developers, Team, Analytics, Activity, AI" },
  { role: "DEVELOPER", perms: "Read, Write, Delete, Developers, Analytics, Activity, AI" },
  { role: "MEMBER", perms: "Read, Write, Analytics, Activity, AI" },
  { role: "VIEWER", perms: "Read, Analytics, Activity" },
];

export default function RolesSettingsPage() {
  const { user } = useAuth();
  const isAdmin = user?.apiRole === "ADMIN";
  const [members, setMembers] = useState<IUser[]>([]);

  useEffect(() => {
    btlApiFetch<{ success: true; members: IUser[] }>("/team/members")
      .then((res) => setMembers(res.members))
      .catch((err) => toast.error(err instanceof BtlApiError ? err.message : "Failed to load roles."));
  }, []);

  const updateRole = async (userId: string, role: TUserRole) => {
    try {
      await btlApiFetch(`/team/members/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setMembers((prev) => prev.map((m) => (m.id === userId ? { ...m, role } : m)));
      toast.success("Role updated");
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Failed to update role.");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <KeyRound className="w-6 h-6 text-brand" />
          Roles &amp; RBAC Matrix
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Enforced server-side via @repo/auth on every /api/v1 endpoint.
        </p>
      </div>

      <div className="rounded-2xl bg-card border border-border/50 divide-y divide-border/40">
        {MATRIX.map((row) => (
          <div key={row.role} className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-brand">{row.role}</span>
            <span className="text-muted-foreground">{row.perms}</span>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-card border border-border/50 overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[500px]">
          <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
            <tr>
              <th className="p-4">Member</th>
              <th className="p-4">Email</th>
              <th className="p-4 text-right">Assigned Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {members.map((m) => (
              <tr key={m.id}>
                <td className="p-4 font-bold text-foreground">{m.name}</td>
                <td className="p-4 text-muted-foreground">{m.email}</td>
                <td className="p-4 text-right">
                  {isAdmin ? (
                    <select
                      value={m.role}
                      onChange={(e) => updateRole(m.id, e.target.value as TUserRole)}
                      className="px-2.5 py-1 rounded-lg bg-muted border border-border font-bold"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="DEVELOPER">DEVELOPER</option>
                      <option value="MEMBER">MEMBER</option>
                      <option value="VIEWER">VIEWER</option>
                    </select>
                  ) : (
                    <span className="font-bold text-brand">{m.role}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
