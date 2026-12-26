"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Folder, Lock, ShieldCheck } from "lucide-react";

type TPackageManager = "npm" | "pnpm" | "yarn";

/* ──────────────────────────────────────────────────────────
 * Interactive RBAC Permission Guard Playground (rbac-manager)
 * ────────────────────────────────────────────────────────── */
type TRole = "admin" | "manager" | "viewer";

type TPermissionKey =
  | "users.read"
  | "users.edit"
  | "billing.view"
  | "roles.manage";

const PERMISSIONS: { key: TPermissionKey; label: string; uiAction: string }[] = [
  { key: "users.read", label: "users.read", uiAction: "View team list" },
  { key: "users.edit", label: "users.edit", uiAction: "Edit members" },
  { key: "billing.view", label: "billing.view", uiAction: "View invoices" },
  { key: "roles.manage", label: "roles.manage", uiAction: "Manage roles" },
];

const ROLE_DEFAULTS: Record<TRole, Record<TPermissionKey, boolean>> = {
  admin: {
    "users.read": true,
    "users.edit": true,
    "billing.view": true,
    "roles.manage": true,
  },
  manager: {
    "users.read": true,
    "users.edit": true,
    "billing.view": true,
    "roles.manage": false,
  },
  viewer: {
    "users.read": true,
    "users.edit": false,
    "billing.view": false,
    "roles.manage": false,
  },
};

function RbacPlayground() {
  const [role, setRole] = useState<TRole>("manager");
  const [overrides, setOverrides] = useState<Record<TPermissionKey, boolean>>(
    ROLE_DEFAULTS.manager
  );

  const selectRole = (nextRole: TRole) => {
    setRole(nextRole);
    setOverrides(ROLE_DEFAULTS[nextRole]);
  };

  const togglePermission = (key: TPermissionKey) => {
    setOverrides((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allowedCount = Object.values(overrides).filter(Boolean).length;

  return (
    <div className="rounded-xl border border-border bg-background/70 p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="portfolio-mono text-[10px] uppercase tracking-[0.14em] text-brand">
          Permission guard preview
        </span>

        {/* Role selector with sliding pill */}
        <div
          className="inline-flex items-center rounded-lg border border-border bg-card p-0.5 text-[11px]"
          role="group"
          aria-label="Select simulated role"
        >
          {(["admin", "manager", "viewer"] as const).map((r) => {
            const active = role === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => selectRole(r)}
                className={`relative cursor-pointer px-2 py-0.5 rounded-md capitalize transition-colors ${
                  active
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="rbac-role-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-md bg-muted"
                  />
                )}
                <span className="relative z-10">{r}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Permission Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {PERMISSIONS.map((perm) => {
          const allowed = overrides[perm.key];
          return (
            <button
              key={perm.key}
              type="button"
              onClick={() => togglePermission(perm.key)}
              aria-pressed={allowed}
              className={`cursor-pointer flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left transition-colors ${
                allowed
                  ? "border-brand/40 bg-accent/60 text-foreground"
                  : "border-border bg-card text-muted-foreground"
              }`}
            >
              <div className="min-w-0">
                <p className="portfolio-mono text-[11px] truncate">
                  {perm.key}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {perm.uiAction}
                </p>
              </div>
              {allowed ? (
                <ShieldCheck className="w-4 h-4 text-brand shrink-0" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-muted-foreground/70 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      <p className="portfolio-mono text-[11px] text-muted-foreground flex items-center justify-between gap-2 pt-1 border-t border-border/60">
        <span>
          role=<span className="text-foreground">{role}</span> ·{" "}
          <span className="text-brand">{allowedCount}</span>/4 allowed
        </span>
        <span className="hidden sm:inline">Click any rule to toggle</span>
      </p>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
 * Interactive CLI Preview Playground (create-devblueprint)
 * ────────────────────────────────────────────────────────── */
type TTemplate = "vite" | "nextjs" | "cra";

const TEMPLATE_INFO: Record<
  TTemplate,
  { label: string; folder: string[]; note: string }
> = {
  vite: {
    label: "Vite",
    folder: ["src/features/", "src/components/", "src/hooks/", "vite.config.ts"],
    note: "Fast SPA setup with feature-based folders.",
  },
  nextjs: {
    label: "Next.js",
    folder: ["src/app/", "src/features/", "src/lib/", "next.config.ts"],
    note: "App Router layout ready for SaaS dashboards.",
  },
  cra: {
    label: "React",
    folder: ["src/features/", "src/components/", "src/services/", "src/App.tsx"],
    note: "Modular React structure with clean separation.",
  },
};

function BlueprintPlayground({ pkgManager }: { pkgManager: TPackageManager }) {
  const [template, setTemplate] = useState<TTemplate>("nextjs");
  const [projectName, setProjectName] = useState("my-app");
  const [copied, setCopied] = useState(false);

  const safeName =
    projectName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-") || "my-app";

  const baseCmd =
    pkgManager === "pnpm"
      ? `pnpm create devblueprint ${safeName}`
      : pkgManager === "yarn"
        ? `yarn create devblueprint ${safeName}`
        : `npx create-devblueprint ${safeName}`;

  const info = TEMPLATE_INFO[template];

  const handleCopy = () => {
    navigator.clipboard.writeText(baseCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl border border-border bg-background/70 p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="portfolio-mono text-[10px] uppercase tracking-[0.14em] text-brand">
          Blueprint preview
        </span>

        {/* Template selector */}
        <div
          className="inline-flex items-center rounded-lg border border-border bg-card p-0.5 text-[11px]"
          role="group"
          aria-label="Preview template structure"
        >
          {(["nextjs", "vite", "cra"] as const).map((tpl) => {
            const active = template === tpl;
            return (
              <button
                key={tpl}
                type="button"
                onClick={() => setTemplate(tpl)}
                className={`relative cursor-pointer px-2 py-0.5 rounded-md transition-colors ${
                  active
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="blueprint-tpl-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-md bg-muted"
                  />
                )}
                <span className="relative z-10">{TEMPLATE_INFO[tpl].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Project name input */}
      <div className="flex items-center gap-2">
        <label
          htmlFor="blueprint-project-name"
          className="text-[11px] text-muted-foreground shrink-0"
        >
          Project:
        </label>
        <input
          id="blueprint-project-name"
          name="projectName"
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="my-app"
          className="w-full px-2.5 py-1 rounded-lg bg-card border border-border portfolio-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand"
        />
      </div>

      {/* Live scaffold command */}
      <button
        type="button"
        onClick={handleCopy}
        className="w-full cursor-pointer flex items-center justify-between gap-2 px-2.5 sm:px-3 py-2 rounded-lg bg-[#1b1a18] text-[#ebe6dc] portfolio-mono text-[10.5px] sm:text-[11px] text-left"
        title="Copy scaffold command"
      >
        <span className="truncate">
          <span className="text-[#45b8a0] mr-1">$</span>
          {baseCmd}
        </span>
        {copied ? (
          <Check className="w-3.5 h-3.5 text-[#76cfb8] shrink-0" />
        ) : (
          <Copy className="w-3.5 h-3.5 text-stone-400 shrink-0" />
        )}
      </button>

      {/* Feature-based structure preview */}
      <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-border/60">
        {info.folder.map((entry) => (
          <span
            key={entry}
            className="inline-flex items-center gap-1.5 portfolio-mono text-[11px] text-muted-foreground truncate"
          >
            <Folder className="w-3 h-3 text-brand shrink-0" />
            <span className="truncate">{entry}</span>
          </span>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">{info.note}</p>
    </div>
  );
}

export function hasPackagePlayground(pkgName: string): boolean {
  return pkgName === "rbac-manager" || pkgName === "create-devblueprint";
}

export function PackagePlayground({
  packageName,
  pkgManager,
}: {
  packageName: string;
  pkgManager: TPackageManager;
}) {
  if (packageName === "rbac-manager") {
    return <RbacPlayground />;
  }
  if (packageName === "create-devblueprint") {
    return <BlueprintPlayground pkgManager={pkgManager} />;
  }
  return null;
}
