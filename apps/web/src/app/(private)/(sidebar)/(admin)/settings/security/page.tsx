"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { Shield, CheckCircle2, MailWarning, Lock } from "lucide-react";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";
import { useAuth } from "@/provider/auth.provider";

export default function SecuritySettingsPage() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await btlApiFetch<{ success: true; message: string }>("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const res = await btlApiFetch<{ success: true; message: string }>(
        "/auth/resend-verification",
        { method: "POST" }
      );
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Failed to resend email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Shield className="w-6 h-6 text-brand" />
          Security Settings
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Manage your password, email verification, and active HttpOnly JWT session.
        </p>
      </div>

      {/* Email verification status */}
      <div className="p-5 rounded-2xl bg-card border border-border/50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {user?.emailVerifiedAt ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          ) : (
            <MailWarning className="w-5 h-5 text-amber-500" />
          )}
          <div>
            <h2 className="text-sm font-bold text-foreground">Email Verification</h2>
            <p className="text-xs text-muted-foreground">
              {user?.email} —{" "}
              {user?.emailVerifiedAt
                ? `Verified on ${user.emailVerifiedAt.split("T")[0]}`
                : "Not verified yet"}
            </p>
          </div>
        </div>
        {!user?.emailVerifiedAt && (
          <button
            type="button"
            disabled={resending}
            onClick={handleResendVerification}
            className="px-4 py-2 rounded-xl bg-brand text-primary-foreground text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {resending ? "Sending..." : "Resend Link"}
          </button>
        )}
      </div>

      {/* Change password form */}
      <form
        onSubmit={handlePasswordChange}
        className="p-6 rounded-2xl bg-card border border-border/50 space-y-4"
      >
        <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Lock className="w-4 h-4 text-brand" />
          Change Password
        </h2>
        <div className="space-y-2 text-xs">
          <label className="block font-bold text-muted-foreground uppercase">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground"
          />
        </div>
        <div className="space-y-2 text-xs">
          <label className="block font-bold text-muted-foreground uppercase">New Password (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-brand text-primary-foreground text-xs font-bold hover:bg-brand/90 cursor-pointer disabled:opacity-50"
        >
          {saving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
