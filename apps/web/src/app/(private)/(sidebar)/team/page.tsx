"use client";

import React, { useEffect, useState } from "react";
import { Users, UserPlus, X, Search, Trash2, Mail } from "lucide-react";
import type { IInvitation, IUser, TUserRole } from "@repo/db/schema";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";
import { useAuth } from "@/provider/auth.provider";

export default function TeamPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.apiRole === "ADMIN";

  const [members, setMembers] = useState<IUser[]>([]);
  const [invitations, setInvitations] = useState<IInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TUserRole>("MEMBER");
  const [searchQuery, setSearchQuery] = useState("");

  const loadTeam = async () => {
    setLoading(true);
    setError(null);
    try {
      const membersRes = await btlApiFetch<{ success: true; members: IUser[] }>("/team/members");
      setMembers(membersRes.members);
      if (isAdmin) {
        const invRes = await btlApiFetch<{ success: true; invitations: IInvitation[] }>(
          "/team/invitations"
        );
        setInvitations(invRes.invitations.filter((i) => !i.acceptedAt));
      }
    } catch (err) {
      setError(err instanceof BtlApiError ? err.message : "Failed to load team directory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, [isAdmin]);

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setError(null);
    try {
      const res = await btlApiFetch<{ success: true; invitation: IInvitation }>(
        "/team/invitations",
        {
          method: "POST",
          body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
        }
      );
      setInvitations((prev) => [res.invitation, ...prev]);
      setInviteEmail("");
      setInviteModalOpen(false);
    } catch (err) {
      setError(err instanceof BtlApiError ? err.message : "Failed to send invitation.");
    }
  };

  const handleRoleChange = async (userId: string, role: TUserRole) => {
    setError(null);
    try {
      await btlApiFetch(`/team/members/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setMembers((prev) => prev.map((m) => (m.id === userId ? { ...m, role } : m)));
    } catch (err) {
      setError(err instanceof BtlApiError ? err.message : "Failed to update role.");
    }
  };

  const handleRemoveMember = async (userId: string) => {
    setError(null);
    try {
      await btlApiFetch(`/team/members/${userId}`, { method: "DELETE" });
      setMembers((prev) => prev.filter((m) => m.id !== userId));
    } catch (err) {
      setError(err instanceof BtlApiError ? err.message : "Failed to remove member.");
    }
  };

  const handleRevokeInvite = async (id: string) => {
    setError(null);
    try {
      await btlApiFetch(`/team/invitations/${id}`, { method: "DELETE" });
      setInvitations((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof BtlApiError ? err.message : "Failed to revoke invitation.");
    }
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

  const filteredUsers = members.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Team &amp; Permissions
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                RBAC Multi-Tenant
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Live organization members, Resend email invitations, and role controls
            </p>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setInviteModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand text-primary-foreground font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Member</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-500">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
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
          {filteredUsers.length} active workspace member{filteredUsers.length === 1 ? "" : "s"}
        </div>
      </div>

      <div className="rounded-[22px] bg-card border border-border/40 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs font-medium min-w-[620px]">
          <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
            <tr>
              <th className="p-4">Member</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Joined</th>
              {isAdmin && <th className="p-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {loading ? (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="p-8 text-center text-muted-foreground animate-pulse">
                  Loading team members...
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-bold text-foreground flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand/20 text-brand font-black flex items-center justify-center text-xs">
                      {u.name.slice(0, 2).toUpperCase()}
                    </div>
                    <span>{u.name}</span>
                  </td>
                  <td className="p-4 text-muted-foreground">{u.email}</td>
                  <td className="p-4">
                    {isAdmin ? (
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as TUserRole)}
                        className="px-2.5 py-1 rounded-lg bg-muted/60 border border-border text-[11px] font-bold text-foreground"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="DEVELOPER">DEVELOPER</option>
                        <option value="MEMBER">MEMBER</option>
                        <option value="VIEWER">VIEWER</option>
                      </select>
                    ) : (
                      <span className={`text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${getRoleBadge(u.role)}`}>
                        {u.role}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-muted-foreground">{u.createdAt.split("T")[0]}</td>
                  {isAdmin && (
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(u.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        title="Remove member"
                        aria-label="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isAdmin && invitations.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Mail className="w-4 h-4 text-brand" />
            Pending Invitations ({invitations.length})
          </h2>
          <div className="rounded-[22px] bg-card border border-border/40 divide-y divide-border/30">
            {invitations.map((inv) => (
              <div key={inv.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-bold text-foreground">{inv.email}</span>
                  <span className="ml-2 text-muted-foreground">
                    Role: {inv.role} · Expires {inv.expiresAt.split("T")[0]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRevokeInvite(inv.id)}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-500 font-bold hover:bg-rose-500/20 cursor-pointer"
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {inviteModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setInviteModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-brand" /> Invite Team Member
              </h3>
              <button type="button" onClick={() => setInviteModalOpen(false)} aria-label="Close modal">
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
                  onChange={(e) => setInviteRole(e.target.value as TUserRole)}
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                >
                  <option value="ADMIN">Admin (Full Control)</option>
                  <option value="DEVELOPER">Developer (API &amp; Code Specs)</option>
                  <option value="MEMBER">Member (Docs &amp; Tasks)</option>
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
