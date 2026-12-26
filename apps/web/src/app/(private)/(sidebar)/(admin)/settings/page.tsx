"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Settings,
  User,
  Palette,
  Bell,
  Link2,
  Trash2,
  Check,
  Moon,
  Sun,
  Monitor,
  Save,
} from "lucide-react";
import { useTheme } from "next-themes";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { settingsOptions } from "./data";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  // Profile State
  const [displayName, setDisplayName] = useState("Jashwant Rana");
  const [email, setEmail] = useState("rana.jashwant07@gmail.com");
  const [bio, setBio] = useState(
    "Senior Software Engineer — Android & Full-Stack. Building Beyond The Limits."
  );
  const [profileSaved, setProfileSaved] = useState(false);

  // Notification Toggles
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [taskNotifs, setTaskNotifs] = useState(true);
  const [aiNotifs, setAiNotifs] = useState(false);
  const [marketplaceNotifs, setMarketplaceNotifs] = useState(false);

  // Connected Integrations
  const integrations = [
    { name: "Google Gemini AI (Free Tier)", status: "Connected", color: "text-emerald-400" },
    { name: "GitHub Repository Webhooks", status: "Not Connected", color: "text-muted-foreground" },
    { name: "Slack Real-Time Dispatcher", status: "Not Connected", color: "text-muted-foreground" },
    { name: "AWS S3 / Cloudflare R2", status: "Connected", color: "text-emerald-400" },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const themeOptions = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "system", label: "System", icon: Monitor },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="flex items-center gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Settings & Preferences
          </h1>
          <p className="text-xs font-medium text-muted-foreground mt-0.5">
            Manage your BTL workspace profile, appearance, notifications, integrations & admin modules
          </p>
        </div>
      </div>

      {/* Workspace Settings Directory */}
      <section className="space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-lg font-bold tracking-tight">Workspace Modules</h2>
          <p className="text-xs text-muted-foreground">
            Configure organization, security, billing, roles, and advanced settings.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {settingsOptions.map((option) => (
            <Link key={option.href} href={option.href} className="block group">
              <Card className="h-full transition-colors hover:bg-muted/50">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-2 rounded-md bg-primary/10 text-primary">
                      <option.icon className="w-5 h-5" />
                    </div>
                    <CardTitle className="text-base group-hover:text-primary transition-colors">
                      {option.title}
                    </CardTitle>
                  </div>
                  <CardDescription>{option.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 1: Profile */}
      <section className="p-6 rounded-[24px] bg-card border border-border/40 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground border-b border-border/30 pb-3">
          <User className="w-4 h-4 text-brand" /> Profile Information
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3 text-xs font-medium">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-muted-foreground uppercase font-bold mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-muted-foreground uppercase font-bold mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
              />
            </div>
          </div>
          <div>
            <label className="block text-muted-foreground uppercase font-bold mb-1">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand h-20 resize-none"
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-primary-foreground font-bold text-xs shadow-md hover:bg-brand/90 transition-all cursor-pointer"
          >
            {profileSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{profileSaved ? "Saved!" : "Save Profile"}</span>
          </button>
        </form>
      </section>

      {/* Section 2: Appearance */}
      <section className="p-6 rounded-[24px] bg-card border border-border/40 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground border-b border-border/30 pb-3">
          <Palette className="w-4 h-4 text-brand" /> Appearance & Theme
        </div>

        <div className="flex flex-wrap gap-3">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const isActive = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  isActive
                    ? "bg-brand text-primary-foreground border-brand shadow-md"
                    : "bg-muted/50 text-muted-foreground border-border/50 hover:border-brand/40"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Notifications */}
      <section className="p-6 rounded-[24px] bg-card border border-border/40 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground border-b border-border/30 pb-3">
          <Bell className="w-4 h-4 text-brand" /> Notification Preferences
        </div>

        <div className="space-y-3 text-xs font-medium">
          {[
            {
              label: "Email Digest Notifications",
              desc: "Weekly summary of BTL platform activity",
              value: emailNotifs,
              setter: setEmailNotifs,
            },
            {
              label: "Task Assignment Alerts",
              desc: "Notify when new tasks are assigned to you",
              value: taskNotifs,
              setter: setTaskNotifs,
            },
            {
              label: "AI Copilot Suggestions",
              desc: "Proactive document & task AI recommendations",
              value: aiNotifs,
              setter: setAiNotifs,
            },
            {
              label: "Marketplace Plugin Updates",
              desc: "New extension versions & security patches",
              value: marketplaceNotifs,
              setter: setMarketplaceNotifs,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30"
            >
              <div>
                <span className="font-bold text-foreground">{item.label}</span>
                <p className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => item.setter(!item.value)}
                className={`w-10 h-5 rounded-full flex items-center transition-all cursor-pointer ${
                  item.value ? "bg-brand justify-end" : "bg-muted-foreground/30 justify-start"
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm mx-0.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Connected Integrations */}
      <section className="p-6 rounded-[24px] bg-card border border-border/40 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground border-b border-border/30 pb-3">
          <Link2 className="w-4 h-4 text-brand" /> Connected Integrations
        </div>

        <div className="space-y-2 text-xs font-medium">
          {integrations.map((itg) => (
            <div
              key={itg.name}
              className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30"
            >
              <span className="font-bold text-foreground">{itg.name}</span>
              <span className={`text-[10px] font-extrabold ${itg.color}`}>{itg.status}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Danger Zone */}
      <section className="p-6 rounded-[24px] bg-card border border-rose-500/20 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-rose-400 border-b border-rose-500/20 pb-3">
          <Trash2 className="w-4 h-4" /> Danger Zone
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="text-xs">
            <span className="font-bold text-foreground">Delete Workspace & All Data</span>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Permanently removes all BTL Docs, Drive files, Tasks, and Products. This action is
              irreversible.
            </p>
          </div>
          <button
            type="button"
            className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold hover:bg-rose-500 hover:text-white transition-all cursor-pointer shrink-0"
          >
            Delete Workspace
          </button>
        </div>
      </section>
    </div>
  );
}

