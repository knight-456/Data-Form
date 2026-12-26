"use client";

import React, { useState, useEffect } from "react";
import { Key, Plus, Copy, Check, ShieldCheck, Webhook, X, AlertTriangle } from "lucide-react";
import type { IPublicApiKey } from "@repo/db";
import { btlApiFetch } from "@/lib/btl-api";

export default function DevelopersPage() {
  const [keys, setKeys] = useState<IPublicApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<{
    name: string;
    plainTextKey: string;
  } | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [environment, setEnvironment] = useState<"LIVE" | "TEST">("TEST");

  // Webhook State
  const [webhookUrl, setWebhookUrl] = useState("https://api.beyondthelimits.dev/webhooks/events");
  const [savedWebhook, setSavedWebhook] = useState(false);

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const data = await btlApiFetch<{ success: true; keys: IPublicApiKey[] }>(
        "/developers/keys"
      );
      setKeys(data.keys);
    } catch (err) {
      console.error("[BTL Developers Error]:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleGenerateKeySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyName.trim()) return;

    try {
      const data = await btlApiFetch<{
        success: true;
        key: IPublicApiKey;
        plainTextKey: string;
      }>("/developers/keys", {
        method: "POST",
        body: JSON.stringify({ name: keyName, environment }),
      });

      setKeys((prev) => [data.key, ...prev]);
      if (data.plainTextKey) {
        setNewlyCreatedKey({
          name: data.key.name,
          plainTextKey: data.plainTextKey,
        });
      }
      setKeyName("");
      setModalOpen(false);
    } catch (err) {
      console.error("Generate key error:", err);
    }
  };

  const handleRevokeKey = async (id: string) => {
    try {
      const data = await btlApiFetch<{ success: true; key: IPublicApiKey }>(
        `/developers/keys/${id}`,
        { method: "DELETE" }
      );
      setKeys((prev) => prev.map((k) => (k.id === id ? data.key : k)));
    } catch (err) {
      console.error("Revoke key error:", err);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedWebhook(true);
    setTimeout(() => setSavedWebhook(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Developer Portal
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                SHA-256 Hashed Keys
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              CSPRNG API key management (hashed at rest, shown once on creation) &amp; webhook registration
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand text-primary-foreground font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Generate API Key</span>
        </button>
      </div>

      {/* Show-Once Plaintext Key Notice */}
      {newlyCreatedKey && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Copy your new key for &ldquo;{newlyCreatedKey.name}&rdquo; — it will not be shown again.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setNewlyCreatedKey(null)}
              className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Dismiss key banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-2 rounded-lg bg-background border border-border text-xs font-mono truncate">
              {newlyCreatedKey.plainTextKey}
            </code>
            <button
              type="button"
              onClick={() => copyToClipboard("new-key", newlyCreatedKey.plainTextKey)}
              className="px-3 py-2 rounded-lg bg-brand text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {copiedId === "new-key" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === "new-key" ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}

      {/* API Keys Table */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-foreground">API Secret Keys</h3>
        <div className="rounded-[22px] bg-card border border-border/40 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-xs font-medium min-w-[640px]">
            <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
              <tr>
                <th className="p-4">Key Name</th>
                <th className="p-4">Env</th>
                <th className="p-4">Key Prefix</th>
                <th className="p-4">Created</th>
                <th className="p-4">Last Used</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs font-bold text-muted-foreground animate-pulse">
                    Loading Developer API Keys...
                  </td>
                </tr>
              ) : keys.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-muted-foreground">
                    No API keys generated yet. Click &ldquo;Generate API Key&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                keys.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-bold text-foreground">{item.name}</td>
                    <td className="p-4">
                      <span
                        className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                          item.environment === "LIVE"
                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                        }`}
                      >
                        {item.environment}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-muted-foreground">{item.prefix}</td>
                    <td className="p-4 text-muted-foreground">
                      {item.createdAt.split("T")[0]}
                    </td>
                    <td className="p-4 text-muted-foreground font-semibold">
                      {item.lastUsedAt ? item.lastUsedAt.split("T")[0] : "Never"}
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.revokedAt
                            ? "bg-rose-500/10 text-rose-500"
                            : "bg-emerald-500/10 text-emerald-500"
                        }`}
                      >
                        {item.revokedAt ? "Revoked" : "Active"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {item.revokedAt ? (
                        <span className="text-[11px] text-muted-foreground">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRevokeKey(item.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Webhooks Section */}
      <div className="p-6 rounded-[24px] bg-card border border-border/40 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 text-foreground font-bold text-sm">
          <Webhook className="w-4 h-4 text-brand" />
          <span>Real-time Event Webhook Registration</span>
        </div>
        <form onSubmit={handleSaveWebhook} className="flex flex-wrap items-center gap-3">
          <input
            type="url"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            required
            className="flex-1 min-w-[280px] px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-xs font-mono text-foreground focus:outline-none focus:border-brand"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-brand text-primary-foreground font-bold text-xs shadow-md hover:bg-brand/90 transition-all cursor-pointer flex items-center gap-1.5"
          >
            {savedWebhook ? <Check className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
            <span>{savedWebhook ? "Webhook Saved!" : "Save Webhook Endpoint"}</span>
          </button>
        </form>
      </div>

      {/* GENERATE API KEY MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <Key className="w-4 h-4 text-brand" /> Generate Secret API Key
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close modal">
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleGenerateKeySubmit} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">
                  Key Description / App Name:
                </label>
                <input
                  type="text"
                  value={keyName}
                  onChange={(e) => setKeyName(e.target.value)}
                  placeholder="e.g. BTL Mobile App Production Integration"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">
                  Environment:
                </label>
                <select
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value as "LIVE" | "TEST")}
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                >
                  <option value="TEST">Sandbox Test</option>
                  <option value="LIVE">Live Production</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand text-primary-foreground font-bold hover:bg-brand/90 transition-all cursor-pointer shadow-md mt-2"
              >
                Generate API Secret Key
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
