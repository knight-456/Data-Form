"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Mail, Phone, Send, X } from "lucide-react";
import { profile } from "../data";
import { newsreader } from "../fonts";

type TQuickConnectModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const topicOptions = [
  "Senior Frontend Engineer role",
  "Senior React Native role",
  "Full-stack / Tech Lead role",
  "Just saying hi",
];

export function QuickConnectModal({ isOpen, onClose }: TQuickConnectModalProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(topicOptions[0]);
  const [senderName, setSenderName] = useState("");
  const [note, setNote] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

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

  const trimmedName = senderName.trim();
  const trimmedNote = note.trim();
  const messageBody = trimmedNote
    ? `${trimmedNote}${trimmedName && !trimmedNote.toLowerCase().includes(trimmedName.toLowerCase()) ? `\n\nBest,\n${trimmedName}` : ""}`
    : `Hi Jashwant,\n\nI came across your site and wanted to reach out about: ${selectedTopic}.\n\nBest,${
        trimmedName ? `\n${trimmedName}` : ""
      }`;

  const mailToUrl = `mailto:${profile.email}?subject=${encodeURIComponent(
    selectedTopic
  )}&body=${encodeURIComponent(messageBody)}`;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profile.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyDraft = () => {
    navigator.clipboard.writeText(`Subject: ${selectedTopic}\n\n${messageBody}`);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2000);
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="quick-note-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`${newsreader.variable} portfolio-theme fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/40 dark:bg-black/70 backdrop-blur-sm`}
          role="dialog"
          aria-modal="true"
          aria-label="Send a quick note"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="quick-note-dialog"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative w-full max-w-md bg-background text-foreground border border-border rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
              <div>
                <h2 className="portfolio-serif text-2xl font-normal text-foreground">
                  Say hello
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Write a quick note to open in email, or copy it directly.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  What&apos;s this about?
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {topicOptions.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSelectedTopic(topic)}
                      className={`cursor-pointer px-3 py-1.5 rounded-full text-xs border transition-colors ${
                        selectedTopic === topic
                          ? "bg-foreground text-background border-foreground"
                          : "bg-card text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="quick-note-name"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  Your name (optional)
                </label>
                <input
                  id="quick-note-name"
                  name="senderName"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex"
                  className="w-full px-3 py-2 rounded-lg bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-note-message"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  Message (optional)
                </label>
                <textarea
                  id="quick-note-message"
                  name="message"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tell me a bit about the team or role..."
                  className="w-full px-3 py-2 rounded-lg bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <a
                  href={mailToUrl}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-sm font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Open in email
                </a>
                <button
                  type="button"
                  onClick={handleCopyDraft}
                  className="cursor-pointer inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full text-sm font-medium border border-border bg-card text-foreground hover:border-brand hover:text-brand transition-colors"
                >
                  {copiedDraft ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-brand" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy note
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="cursor-pointer inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
              >
                {copiedEmail ? (
                  <Check className="w-3.5 h-3.5 text-brand" />
                ) : (
                  <Mail className="w-3.5 h-3.5 text-brand" />
                )}
                <span>{copiedEmail ? "Email copied" : profile.email}</span>
              </button>
              <a
                href={`tel:${profile.phone}`}
                className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-brand" />
                <span>{profile.phone}</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
