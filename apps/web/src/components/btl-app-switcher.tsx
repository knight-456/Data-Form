"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  FileText,
  HardDrive,
  Briefcase,
  Bot,
  Package,
  CheckSquare,
  Sparkles,
  ShieldAlert,
  X,
  ExternalLink,
} from "lucide-react";

type TBtlApp = {
  id: string;
  name: string;
  tagline: string;
  href: string;
  icon: React.ElementType;
  gradient: string;
  isAi?: boolean;
};

const btlApps: TBtlApp[] = [
  {
    id: "portfolio",
    name: "Portfolio",
    tagline: "Executive Showcase",
    href: "/portfolio",
    icon: Briefcase,
    gradient: "from-blue-600 to-indigo-600",
  },
  {
    id: "dashboard",
    name: "Dashboard",
    tagline: "Unified Ops Portal",
    href: "/dashboard",
    icon: LayoutGrid,
    gradient: "from-indigo-600 to-purple-600",
  },
  {
    id: "docs",
    name: "BTL Docs",
    tagline: "Document Creation",
    href: "/documents",
    icon: FileText,
    gradient: "from-cyan-600 to-blue-600",
  },
  {
    id: "drive",
    name: "BTL Drive",
    tagline: "Cloud File Storage",
    href: "/storage",
    icon: HardDrive,
    gradient: "from-emerald-600 to-teal-600",
  },
  {
    id: "products",
    name: "BTL Products",
    tagline: "Inventory & SaaS",
    href: "/product",
    icon: Package,
    gradient: "from-amber-600 to-orange-600",
  },
  {
    id: "tasks",
    name: "BTL Tasks",
    tagline: "Task Tickets & Sync",
    href: "/tasks",
    icon: CheckSquare,
    gradient: "from-rose-600 to-pink-600",
  },
  {
    id: "ai",
    name: "BTL AI",
    tagline: "100% Free Gemini Assistant",
    href: "#ai-copilot",
    icon: Bot,
    gradient: "from-brand via-purple-600 to-indigo-600",
    isAi: true,
  },
  {
    id: "admin",
    name: "BTL Admin",
    tagline: "System Control",
    href: "/audit",
    icon: ShieldAlert,
    gradient: "from-slate-700 to-slate-900",
  },
];

export function BtlAppSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Google-Style 9-Dot App Switcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 rounded-full transition-all cursor-pointer ${
          isOpen
            ? "bg-brand text-primary-foreground shadow-md rotate-90"
            : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50"
        }`}
        aria-label="Beyond The Limits App Launcher Grid"
        title="Google-Style BTL App Switcher"
      >
        <LayoutGrid className="w-4 h-4" />
      </button>

      {/* Dropdown 9-App Product Suite Grid */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-[340px] sm:w-[380px] bg-card text-card-foreground border border-border/80 rounded-[28px] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-[99999] animate-in zoom-in-95 duration-200">
          
          {/* Dropdown Header */}
          <div className="flex items-center justify-between border-b border-border/40 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-brand text-primary-foreground font-black text-xs">
                BTL
              </span>
              <h3 className="text-xs font-bold text-foreground">Beyond The Limits Products</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 3x3 Product App Grid */}
          <div className="grid grid-cols-3 gap-3">
            {btlApps.map((app) => {
              const Icon = app.icon;
              return (
                <Link
                  key={app.id}
                  href={app.href}
                  onClick={() => setIsOpen(false)}
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-muted/40 hover:bg-muted border border-border/30 hover:border-brand/40 text-center transition-all duration-200 group cursor-pointer relative"
                >
                  <div
                    className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${app.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform mb-2`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-foreground group-hover:text-brand transition-colors line-clamp-1">
                    {app.name}
                  </span>
                  <span className="text-[9px] font-semibold text-muted-foreground line-clamp-1">
                    {app.tagline}
                  </span>

                  {app.isAi && (
                    <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-amber-400 text-black text-[8px] font-black shadow-sm">
                      FREE
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Footer Navigation Link */}
          <div className="mt-4 pt-3 border-t border-border/40 text-center">
            <Link
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand hover:underline"
            >
              <span>Explore All BTL Ecosystem Apps</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
