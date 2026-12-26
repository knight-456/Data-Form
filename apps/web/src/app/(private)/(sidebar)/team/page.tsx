"use client";

import React, { useState } from "react";
import { Users, UserPlus, Shield, Mail, Check, X, Search, Lock } from "lucide-react";
import { initialUsers } from "@repo/db/seed";
import type { IUser, TUserRole } from "@repo/db/schema";

export default function TeamPage() {
  const [users, setUsers] = useState<IUser[]>(initialUsers);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TUserRole>("DEVELOPER");
  const [searchQuery, setSearchQuery] = useState("");

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    const newUser: IUser = {
      id: `usr-${Date.now()}`,
      email: inviteEmail,
      name: inviteEmail.split("@")[0],
      role: inviteRole,
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    setInviteEmail("");
    setInviteModalOpen(false);
  };

  const getRoleBadge = (r: TUserRole) => {
    switch (r) {
      case "ADMIN":
        return "bg-brand/10 text-brand border-brand/20";
      case "DEVELOPER":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "MEMBER":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      default:
        return "bg-muted text-muted-foreground border-border/40";
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Team & Permissions
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                RBAC Multi-Tenant
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Manage organization members, role permissions & developer access controls
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setInviteModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand text-primary-foreground font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite Member</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search member name or email..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-card border border-border/50 text-xs font-medium text-foreground focus:outline-none focus:border-brand"
          />
        </div>

        <div className="text-xs font-bold text-muted-foreground">
          Showing {filteredUsers.length} active workspace members
        </div>
      </div>

      {/* Members Directory Table */}
      <div className="rounded-[22px] bg-card border border-border/40 overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs font-medium">
          <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
            <tr>
              <th className="p-4">Member</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Joined</th>
              <th className="p-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {filteredUsers.map((u) => (
              <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                <td className="p-4 font-bold text-foreground flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand/20 text-brand font-black flex items-center justify-center text-xs">
                    {u.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span>{u.name}</span>
                </td>
                <td className="p-4 text-muted-foreground">{u.email}</td>
                <td className="p-4">
                  <span className={`text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${getRoleBadge(u.role)}`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-4 text-muted-foreground">{u.createdAt.split("T")[0]}</td>
                <td className="p-4 text-right">
                  <span className="text-[10px] font-bold text-emerald-400">Active</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* INVITE MEMBER MODAL */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setInviteModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-brand" /> Invite Team Member
              </h3>
              <button type="button" onClick={() => setInviteModalOpen(false)}>
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">Email Address:</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@beyondthelimits.dev"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">Assign Role:</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                >
                  <option value="ADMIN">Admin (Full Control)</option>
                  <option value="DEVELOPER">Developer (API & Code Specs)</option>
                  <option value="MEMBER">Member (Docs & Tasks)</option>
                  <option value="VIEWER">Viewer (Read-Only)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand text-primary-foreground font-bold hover:bg-brand/90 transition-all cursor-pointer shadow-md mt-2"
              >
                Send Workspace Invitation
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
