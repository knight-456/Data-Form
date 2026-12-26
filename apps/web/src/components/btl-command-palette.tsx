"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Command, FileText, CheckSquare, Package, HardDrive, Users, BarChart3, Settings, ArrowRight } from "lucide-react";

type TSearchItem = {
  id: string;
  title: string;
  category: string;
  href: string;
  icon: React.ElementType;
};

const searchableItems: TSearchItem[] = [
  { id: "s-1", title: "BTL Docs — Rich Text Editor", category: "Product Suite", href: "/documents", icon: FileText },
  { id: "s-2", title: "BTL Drive — Cloud File Storage", category: "Product Suite", href: "/storage", icon: HardDrive },
  { id: "s-3", title: "BTL Tasks — Kanban Board", category: "Product Suite", href: "/tasks", icon: CheckSquare },
  { id: "s-4", title: "BTL Products — Inventory Suite", category: "Product Suite", href: "/product", icon: Package },
  { id: "s-5", title: "BTL Analytics — Revenue Charts", category: "Product Suite", href: "/reports", icon: BarChart3 },
  { id: "s-6", title: "BTL Team — RBAC Permissions", category: "Platform", href: "/team", icon: Users },
  { id: "s-7", title: "Settings — Profile & Theme", category: "Platform", href: "/settings", icon: Settings },
  { id: "s-8", title: "Create New Task Ticket", category: "Quick Action", href: "/tasks", icon: CheckSquare },
  { id: "s-9", title: "Upload File to BTL Drive", category: "Quick Action", href: "/storage", icon: HardDrive },
  { id: "s-10", title: "Create New Document", category: "Quick Action", href: "/documents", icon: FileText },
];

export function BtlCommandPalette() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = query.trim()
    ? searchableItems.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase())
      )
    : searchableItems;

  // Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setActiveIndex(0);
    }
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1));
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        router.push(filtered[activeIndex].href);
        setIsOpen(false);
      }
    },
    [filtered, activeIndex, router]
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999999] flex items-start justify-center pt-[15vh]">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

      <div
        className="relative z-10 w-full max-w-lg bg-card border border-border/80 rounded-[24px] shadow-[0_25px_60px_rgba(0,0,0,0.5)] overflow-hidden"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border/40">
          <Search className="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
            placeholder="Search BTL products, actions, or settings..."
            className="flex-1 bg-transparent text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-muted/60 border border-border/50 text-[10px] font-bold text-muted-foreground">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs font-bold text-muted-foreground">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-brand/10 text-brand border border-brand/20"
                      : "text-foreground hover:bg-muted/50 border border-transparent"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-brand" : "text-muted-foreground"}`} />
                  <div className="flex-1">
                    <span className="font-bold">{item.title}</span>
                    <span className="ml-2 text-[10px] text-muted-foreground font-semibold">{item.category}</span>
                  </div>
                  {isActive && <ArrowRight className="w-3.5 h-3.5 text-brand" />}
                </Link>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between px-5 py-2.5 border-t border-border/30 text-[10px] font-bold text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-muted border border-border/40">↑</kbd><kbd className="px-1.5 py-0.5 rounded bg-muted border border-border/40">↓</kbd> Navigate</span>
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-muted border border-border/40">↵</kbd> Open</span>
          </div>
          <span className="flex items-center gap-1"><Command className="w-3 h-3" />K to toggle</span>
        </div>
      </div>
    </div>
  );
}
