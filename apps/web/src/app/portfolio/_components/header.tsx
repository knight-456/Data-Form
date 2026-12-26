"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Moon, Sun, Menu, X, Search, ExternalLink } from "lucide-react";
import { useTheme } from "next-themes";
import { navItems, profile } from "../data";
import { newsreader } from "../fonts";

export function Header({
  scrollToSection,
  onOpenCommand,
  onOpenResume,
}: {
  scrollToSection: (id: string) => void;
  onOpenCommand: () => void;
  onOpenResume: () => void;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? Math.min(100, (y / total) * 100) : 0);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const updateActive = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (y < 240) {
        setActiveSection("");
        return;
      }

      if (y + vh >= docHeight - 80) {
        setActiveSection("contact");
        return;
      }

      let current = "";
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 160) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
    return () => window.removeEventListener("scroll", updateActive);
  }, []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? "bg-background/90 backdrop-blur-md border-b border-border"
          : "bg-background/60 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        {/* Wordmark */}
        <button
          type="button"
          onClick={() => scrollToSection("top")}
          className="group flex items-baseline gap-2 cursor-pointer text-left shrink-0"
          aria-label="Scroll to top"
        >
          <span className="portfolio-serif text-[1.25rem] sm:text-[1.35rem] font-medium tracking-[-0.02em] text-foreground group-hover:text-brand transition-colors">
            {profile.name}
          </span>
          <span className="hidden md:inline-block w-1.5 h-1.5 rounded-full bg-brand translate-y-[-1px]" />
        </button>

        {/* Clean Horizontal Text Navigation */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Portfolio sections">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative py-1 text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="header-active-nav"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-brand"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer border border-transparent hover:border-border"
            aria-label="Open quick jump menu"
            title="Quick jump (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <kbd className="portfolio-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label="Toggle light or dark mode"
            title="Toggle theme"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="cursor-pointer hidden sm:inline-flex items-center gap-1.5 ml-1 px-3.5 py-1.5 rounded-full text-[13px] font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg text-foreground hover:bg-muted lg:hidden cursor-pointer transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Hairline scroll indicator */}
      <div className="h-[1.5px] w-full bg-transparent">
        <div
          className="h-full bg-brand/70 transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Animated Mobile Drawer */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <div
                className={`${newsreader.variable} portfolio-theme fixed inset-0 z-[9999] lg:hidden`}
                role="dialog"
                aria-modal="true"
                aria-label="Navigation menu"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 bg-black/35 dark:bg-black/65 backdrop-blur-[2px]"
                  onClick={() => setMobileMenuOpen(false)}
                />
                <motion.aside
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", stiffness: 360, damping: 36 }}
                  className="fixed top-0 right-0 bottom-0 w-[290px] max-w-[85vw] bg-background text-foreground border-l border-border p-6 flex flex-col justify-between shadow-2xl"
                >
                  <div>
                    <div className="flex items-center justify-between pb-5 border-b border-border">
                      <div>
                        <p className="portfolio-serif text-lg font-medium text-foreground">
                          {profile.name}
                        </p>
                        <p className="text-xs text-muted-foreground">{profile.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                        aria-label="Close navigation menu"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <nav className="mt-5 flex flex-col" aria-label="Mobile portfolio sections">
                      {navItems.map((item, idx) => {
                        const isActive = activeSection === item.id;
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            initial={{ opacity: 0, x: 14 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.04 + idx * 0.03, duration: 0.2 }}
                            onClick={() => {
                              setMobileMenuOpen(false);
                              setTimeout(() => scrollToSection(item.id), 160);
                            }}
                            className={`py-3 text-left text-[16px] border-b border-border/60 transition-colors cursor-pointer flex items-center justify-between ${
                              isActive
                                ? "text-brand font-medium"
                                : "text-foreground/85 hover:text-brand"
                            }`}
                          >
                            <span className="portfolio-serif">{item.label}</span>
                            {isActive && <span className="w-1.5 h-1.5 rounded-full bg-brand" />}
                          </motion.button>
                        );
                      })}
                    </nav>
                  </div>

                  <div className="space-y-3 pt-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onOpenCommand();
                        }}
                        className="inline-flex items-center gap-1.5 py-2 px-3 rounded-lg border border-border hover:text-foreground cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        Quick jump
                      </button>
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="inline-flex items-center gap-1.5 py-2 px-3 rounded-lg border border-border hover:text-foreground cursor-pointer"
                      >
                        {resolvedTheme === "dark" ? (
                          <>
                            <Sun className="w-3.5 h-3.5" /> Light
                          </>
                        ) : (
                          <>
                            <Moon className="w-3.5 h-3.5" /> Dark
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 py-1 text-xs font-medium text-muted-foreground">
                      <a
                        href={profile.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-brand"
                      >
                        GitHub <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={profile.medium}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-brand"
                      >
                        Medium <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={profile.npm}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-brand"
                      >
                        npm <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={profile.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-brand"
                      >
                        LinkedIn <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenResume();
                      }}
                      className="cursor-pointer w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Preview Resume
                    </button>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  );
}
