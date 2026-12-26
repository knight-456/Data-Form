"use client";

import React, { useState, useEffect } from "react";
import { Key, Plus, Copy, Check, Eye, EyeOff, ShieldCheck, Webhook, Cpu, RefreshCw, X } from "lucide-react";
import { TApiKey } from "../../../api/btl/developers/route";

export default function DevelopersPage() {
  const [keys, setKeys] = useState<TApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [visibleKeyId, setVisibleKeyId] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [environment, setEnvironment] = useState<"LIVE" | "TEST">("LIVE");

  // Webhook State
  const [webhookUrl, setWebhookUrl] = useState("https://api.beyondthelimits.dev/webhooks/events");
  const [savedWebhook, setSavedWebhook] = useState(false);

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/btl/developers");
      const data = await res.json();
      if (data.success) {
        setKeys(data.keys);
      }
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
      const res = await fetch("/api/btl/developers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: keyName, environment }),
      });

      const data = await res.json();
      if (data.success) {
        setKeys((prev) => [data.key, ...prev]);
        setKeyName("");
        setModalOpen(false);
      }
    } catch (err) {
      console.error("Generate key error:", err);
    }
  };

  const copyToClipboard = (keyId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKeyId(keyId);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  const toggleKeyVisibility = (keyId: string) => {
    setVisibleKeyId(visibleKeyId === keyId ? null : keyId);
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
                API & Webhooks
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Secret API key management, rate limit meters & event webhook endpoint registration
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

      {/* API Keys Table */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-foreground">API Secret Keys</h3>
        <div className="rounded-[22px] bg-card border border-border/40 overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs font-medium">
            <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
              <tr>
                <th className="p-4">Key Name</th>
                <th className="p-4">Env</th>
                <th className="p-4">Secret API Key</th>
                <th className="p-4">Created</th>
                <th className="p-4">Last Used</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-xs font-bold text-muted-foreground animate-pulse">
                    Loading Developer API Keys...
                  </td>
                </tr>
              ) : keys.map((item) => (
                <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-bold text-foreground">{item.name}</td>
                  <td className="p-4">
                    <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                      item.environment === "LIVE" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    }`}>
                      {item.environment}
                    </span>
                  </td>
                  <td className="p-4 font-mono">
                    {visibleKeyId === item.id ? item.key : `${item.key.slice(0, 14)}••••••••••••••••`}
                  </td>
                  <td className="p-4 text-muted-foreground">{item.createdAt}</td>
                  <td className="p-4 text-muted-foreground font-semibold">{item.lastUsed}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => toggleKeyVisibility(item.id)}
                      className="p-1.5 rounded-lg bg-muted/60 hover:bg-muted text-foreground transition-colors cursor-pointer"
                    >
                      {visibleKeyId === item.id ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(item.id, item.key)}
                      className="p-1.5 rounded-lg bg-brand text-primary-foreground font-bold transition-colors cursor-pointer"
                    >
                      {copiedKeyId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </td>
                </tr>
              ))}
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
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleGenerateKeySubmit} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">Key Description / App Name:</label>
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
                <label className="block text-muted-foreground uppercase font-bold mb-1">Environment:</label>
                <select
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                >
                  <option value="LIVE">Live Production</option>
                  <option value="TEST">Sandbox Test</option>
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
