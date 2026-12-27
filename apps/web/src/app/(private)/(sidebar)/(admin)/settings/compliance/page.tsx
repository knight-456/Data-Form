"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Download, Trash2, ShieldCheck } from "lucide-react";
import { BTL_API_BASE, btlApiFetch, BtlApiError } from "@/lib/btl-api";
import { useAuth } from "@/provider/auth.provider";

export default function ComplianceSettingsPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch(`${BTL_API_BASE}/auth/export`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `btl-data-export-${new Date().toISOString().split("T")[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Data export downloaded");
    } catch {
      toast.error("Unable to export data.");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!window.confirm("This will permanently delete your account. Continue?")) return;
    setDeleting(true);
    try {
      await btlApiFetch("/auth/account", {
        method: "DELETE",
        body: JSON.stringify({ password }),
      });
      toast.success("Account deleted.");
      await logout();
      router.replace("/login");
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Account deletion failed.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-brand" />
          Compliance &amp; Privacy (GDPR)
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Export a complete copy of your organization data or permanently delete your account.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-card border border-border/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-foreground">Export Organization Data</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Downloads documents, tasks, products, calendar events, files, and audit logs as JSON.
          </p>
        </div>
        <button
          type="button"
          disabled={exporting}
          onClick={handleExport}
          className="px-4 py-2.5 rounded-xl bg-brand text-primary-foreground text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          {exporting ? "Exporting..." : "Download JSON"}
        </button>
      </div>

      <form
        onSubmit={handleDeleteAccount}
        className="p-6 rounded-2xl bg-rose-500/5 border border-rose-500/30 space-y-4"
      >
        <div>
          <h2 className="text-sm font-bold text-rose-500 flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            Danger Zone — Delete Account
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Enter your password to permanently revoke sessions and delete your user record.
          </p>
        </div>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Confirm current password"
          className="w-full px-4 py-2.5 rounded-xl bg-background border border-rose-500/30 text-xs text-foreground"
        />
        <button
          type="submit"
          disabled={deleting}
          className="px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer disabled:opacity-50"
        >
          {deleting ? "Deleting..." : "Permanently Delete Account"}
        </button>
      </form>
    </div>
  );
}
