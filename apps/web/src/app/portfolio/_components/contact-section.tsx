"use client";

import { useState } from "react";
import { Check, Copy, Download, ExternalLink, Mail, Phone } from "lucide-react";
import { profile, RESUME_URL } from "../data";

export function ContactSection({ onOpenChat }: { onOpenChat: () => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="contact"
      className="mx-auto max-w-5xl px-5 pt-14 pb-12 sm:px-8 sm:pt-20 border-t border-border scroll-mt-20"
    >
      <div className="max-w-2xl">
        <p className="portfolio-mono text-[11px] font-medium uppercase tracking-[0.14em] text-brand">
          Get in touch
        </p>
        <h2 className="portfolio-serif mt-3 text-[2.1rem] sm:text-[2.9rem] font-normal leading-[1.1] tracking-[-0.025em] text-foreground">
          Let&apos;s build something <em className="italic text-brand">useful</em> together.
        </h2>
        <p className="mt-4 text-[15.5px] leading-[1.7] text-muted-foreground">
          If you&apos;re hiring for a senior frontend or React Native role—or just
          want to talk shop about offline-first mobile apps—I&apos;m happy to chat.
          I usually reply the same day.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenChat}
            className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Write a quick note</span>
          </button>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-foreground bg-card border border-border hover:border-foreground/30 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-brand" />
                <span className="text-brand">Copied email</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-muted-foreground" />
                <span>{profile.email}</span>
              </>
            )}
          </button>

          <a
            href={`tel:${profile.phone}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Phone className="w-4 h-4 text-brand" />
            <span>{profile.phone}</span>
          </a>
        </div>
      </div>

      {/* Calm, classic footer */}
      <footer className="mt-16 pt-7 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] text-muted-foreground">
        <p>
          © {new Date().getFullYear()} {profile.name} · {profile.location}
        </p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            GitHub <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            LinkedIn <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={profile.medium}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            Medium <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={profile.npm}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            npm <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={RESUME_URL}
            download="JASHWANT_RANA_RESUME.pdf"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            Resume <Download className="w-3 h-3" />
          </a>
        </div>
      </footer>
    </section>
  );
}
