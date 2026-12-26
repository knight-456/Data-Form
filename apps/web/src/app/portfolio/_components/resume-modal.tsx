"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Download, ExternalLink, FileText, X } from "lucide-react";
import { profile, RESUME_FILE_NAME, RESUME_URL } from "../data";
import { newsreader } from "../fonts";

export function ResumeModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="resume-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`${newsreader.variable} portfolio-theme fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-5 bg-black/45 dark:bg-black/75 backdrop-blur-sm`}
          role="dialog"
          aria-modal="true"
          aria-label="Resume preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="resume-dialog"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="w-full h-[100dvh] sm:h-[90vh] sm:max-w-4xl bg-background text-foreground sm:border border-border rounded-none sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-border bg-card shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-brand shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {profile.name} — Resume
                  </p>
                  <p className="portfolio-mono text-[11px] text-muted-foreground truncate">
                    {RESUME_FILE_NAME}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Open tab <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={RESUME_URL}
                  download={RESUME_FILE_NAME}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label="Close resume preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Inline PDF Viewer with clean mobile fallback */}
            <div className="flex-1 bg-muted/40 relative overflow-hidden">
              <iframe
                src={`${RESUME_URL}#toolbar=1&view=FitH`}
                title={`${profile.name} Resume PDF`}
                className="hidden sm:block w-full h-full border-0"
              />
              <div className="sm:hidden h-full flex flex-col items-center justify-center p-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-card border border-border flex items-center justify-center text-brand mb-4">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="portfolio-serif text-xl text-foreground">
                  {profile.name} — CV
                </h3>
                <p className="mt-2 text-xs text-muted-foreground max-w-xs leading-relaxed">
                  Mobile browsers handle PDFs best natively. Open in a new tab or
                  download directly below.
                </p>
                <div className="mt-6 flex flex-col w-full max-w-xs gap-2.5">
                  <a
                    href={RESUME_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium bg-foreground text-background"
                  >
                    Open PDF <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={RESUME_URL}
                    download={RESUME_FILE_NAME}
                    className="inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium border border-border bg-card text-foreground"
                  >
                    Download PDF <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
