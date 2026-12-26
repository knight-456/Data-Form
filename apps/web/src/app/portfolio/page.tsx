"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { BackgroundElements } from "./_components/background-elements";
import { Header } from "./_components/header";
import { HeroSection } from "./_components/hero-section";
import { AppsSection } from "./_components/apps-section";
import { PackagesSection } from "./_components/packages-section";
import { ExperienceSection } from "./_components/experience-section";
import { SystemsSection } from "./_components/systems-section";
import { CodeDiffViewer } from "./_components/code-diff-viewer";
import { SkillsSection } from "./_components/skills-section";
import { BlogsSection } from "./_components/blogs-section";
import { TestimonialsSection } from "./_components/testimonials-section";
import { ContactSection } from "./_components/contact-section";
import { TerminalOverlay } from "./_components/terminal-overlay";
import { QuickConnectModal } from "./_components/quick-connect-modal";
import { ResumeModal } from "./_components/resume-modal";

export default function PortfolioPage() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [quickConnectOpen, setQuickConnectOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (!element) return;

    const headerOffset = 72;
    const top = element.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: "smooth",
    });

    if (sectionId === "top") {
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    window.history.replaceState(null, "", `#${sectionId}`);
  };

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const isLocalhost =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "[::1]" ||
        window.location.hostname.endsWith(".local");

      if (process.env.NODE_ENV === "production" && !isLocalhost) {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      }
    }
  }, []);

  useEffect(() => {
    const revealVisible = () => {
      const threshold = window.innerHeight + 120;
      document
        .querySelectorAll(".reveal-on-scroll:not([data-animate='true'])")
        .forEach((el) => {
          // Reveal anything currently on screen OR already scrolled past during fast jumps
          if (el.getBoundingClientRect().top <= threshold) {
            el.setAttribute("data-animate", "true");
          }
        });
    };

    const timeoutId = setTimeout(revealVisible, 60);
    window.addEventListener("scroll", revealVisible, { passive: true });
    window.addEventListener("resize", revealVisible, { passive: true });
    const mutationObserver = new MutationObserver(revealVisible);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("scroll", revealVisible);
      window.removeEventListener("resize", revealVisible);
      mutationObserver.disconnect();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <main
        id="top"
        className="relative min-h-screen overflow-x-clip text-foreground selection:bg-brand/20 selection:text-foreground"
      >
        <BackgroundElements />
        <Header
          scrollToSection={scrollToSection}
          onOpenCommand={() => setCommandOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />

        <HeroSection
          onOpenChat={() => setQuickConnectOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />
        <AppsSection />
        <PackagesSection />
        <ExperienceSection />
        <SystemsSection />
        <CodeDiffViewer />
        <SkillsSection />
        <BlogsSection />
        <TestimonialsSection />
        <ContactSection onOpenChat={() => setQuickConnectOpen(true)} />

        {/* Quick Jump Command Palette (Ctrl/Cmd+K or header search icon) */}
        <TerminalOverlay
          isOpen={commandOpen}
          onOpenChange={setCommandOpen}
          scrollToSection={scrollToSection}
        />

        {/* Quick Note / Contact Modal */}
        <QuickConnectModal
          isOpen={quickConnectOpen}
          onClose={() => setQuickConnectOpen(false)}
        />

        {/* Resume Preview Modal */}
        <ResumeModal
          isOpen={resumeOpen}
          onClose={() => setResumeOpen(false)}
        />

        {/* Single subtle back-to-top button */}
        <AnimatePresence>
          {showBackToTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => scrollToSection("top")}
              className="cursor-pointer fixed bottom-5 right-5 z-40 p-2.5 rounded-full bg-card/95 backdrop-blur-sm border border-border text-muted-foreground hover:text-foreground hover:border-brand/50 shadow-md transition-colors"
              aria-label="Back to top"
              title="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
