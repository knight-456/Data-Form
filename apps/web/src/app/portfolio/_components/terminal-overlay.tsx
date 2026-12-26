"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  Download,
  Mail,
  Moon,
  Package,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { profile, RESUME_URL } from "../data";
import { newsreader } from "../fonts";

export function TerminalOverlay({
  isOpen,
  onOpenChange,
  scrollToSection,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  scrollToSection: (id: string) => void;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!isOpen);
      } else if (e.key === "Escape" && isOpen) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onOpenChange]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setCopiedEmail(false);
      document.body.style.overflow = "hidden";
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const actions = [
    {
      id: "apps",
      label: "Mobile Apps",
      hint: "Three shipped Android apps on Google Play",
      icon: ArrowRight,
      run: () => {
        onOpenChange(false);
        scrollToSection("apps");
      },
    },
    {
      id: "packages",
      label: "npm Packages",
      hint: "Live packages synced from registry.npmjs.org",
      icon: Package,
      run: () => {
        onOpenChange(false);
        scrollToSection("packages");
      },
    },
    {
      id: "experience",
      label: "Experience",
      hint: "Work history and education",
      icon: ArrowRight,
      run: () => {
        onOpenChange(false);
        scrollToSection("experience");
      },
    },
    {
      id: "systems",
      label: "Systems & Architecture",
      hint: "Multi-tenant CRM, healthcare & commerce",
      icon: ArrowRight,
      run: () => {
        onOpenChange(false);
        scrollToSection("systems");
      },
    },
    {
      id: "writing",
      label: "Writing (Medium)",
      hint: `Live stories from ${profile.mediumHandle}`,
      icon: BookOpen,
      run: () => {
        onOpenChange(false);
        scrollToSection("blogs");
      },
    },
    {
      id: "contact",
      label: "Contact",
      hint: "Email, phone, and links",
      icon: Mail,
      run: () => {
        onOpenChange(false);
        scrollToSection("contact");
      },
    },
    {
      id: "copy-email",
      label: copiedEmail ? "Email copied!" : "Copy email address",
      hint: profile.email,
      icon: copiedEmail ? Check : Mail,
      run: () => {
        navigator.clipboard.writeText(profile.email);
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 1800);
      },
    },
    {
      id: "resume",
      label: "Download resume (PDF)",
      hint: "Latest CV",
      icon: Download,
      run: () => {
        onOpenChange(false);
        window.open(RESUME_URL, "_blank");
      },
    },
    {
      id: "theme",
      label: resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode",
      hint: "Appearance",
      icon: resolvedTheme === "dark" ? Sun : Moon,
      run: () => {
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
      },
    },
  ];

  const filtered = actions.filter(
    (a) =>
      a.label.toLowerCase().includes(query.toLowerCase()) ||
      a.hint.toLowerCase().includes(query.toLowerCase())
  );

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="quick-jump-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className={`${newsreader.variable} portfolio-theme fixed inset-0 z-[100] flex items-start justify-center pt-[14vh] px-4 bg-black/35 dark:bg-black/65 backdrop-blur-[2px]`}
          role="dialog"
          aria-modal="true"
          aria-label="Quick jump menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
        >
          <motion.div
            key="quick-jump-dialog"
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="w-full max-w-lg rounded-2xl bg-background text-foreground border border-border shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" />
              <input
                ref={inputRef}
                id="portfolio-quick-jump"
                name="quickJump"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a section or action..."
                aria-label="Jump to a section or action"
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="cursor-pointer p-1 rounded text-muted-foreground hover:text-foreground"
                aria-label="Close quick jump menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[340px] overflow-y-auto p-2">
              {filtered.length > 0 ? (
                filtered.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.run}
                      className="w-full cursor-pointer flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-muted transition-colors group"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground group-hover:text-brand transition-colors">
                          {item.label}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.hint}
                        </p>
                      </div>
                      <Icon className="w-4 h-4 text-muted-foreground group-hover:text-brand shrink-0" />
                    </button>
                  );
                })
              ) : (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  Nothing matching &ldquo;{query}&rdquo;
                </p>
              )}
            </div>

            <div className="px-4 py-2 border-t border-border bg-muted/40 flex items-center justify-between text-[11px] text-muted-foreground portfolio-mono">
              <span>Esc to close</span>
              <span>⌘K / Ctrl+K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
