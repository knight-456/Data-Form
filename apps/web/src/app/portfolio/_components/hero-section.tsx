"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDownRight, Check, Copy, FileText, Mail, MapPin } from "lucide-react";
import { highlights, nowNote, profile } from "../data";

export function HeroSection({
  onOpenChat,
  onOpenResume,
}: {
  onOpenChat: () => void;
  onOpenResume: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="mx-auto max-w-5xl px-5 pt-10 pb-12 sm:px-8 sm:pt-16 sm:pb-16">
      <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-center lg:gap-14">
        {/* Left: Warm Human Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0"
        >
          <div className="inline-flex items-center gap-2 text-[13px] text-muted-foreground mb-5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
            <span>Open to senior frontend &amp; React Native roles</span>
          </div>

          <h1 className="portfolio-serif text-[2.35rem] sm:text-[3.25rem] lg:text-[3.7rem] font-normal leading-[1.08] tracking-[-0.025em] text-foreground">
            Hi, I&apos;m Jashwant. I build{" "}
            <em className="italic text-brand font-normal">dependable</em>{" "}
            mobile &amp; web apps for everyday work.
          </h1>

          <p className="mt-6 max-w-xl text-[15.5px] sm:text-[16.5px] leading-[1.7] text-muted-foreground">
            I&apos;m a senior software engineer based in{" "}
            <span className="text-foreground font-medium">Dehradun, India</span>.
            Over the past four years I&apos;ve shipped workforce attendance apps,
            CRM dashboards, and e-commerce products—mostly with React, Next.js,
            TypeScript, and React Native.
          </p>

          {/* Natural Action Links */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenChat}
              className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-foreground text-background hover:bg-brand hover:text-brand-foreground transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Say hello</span>
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-foreground bg-card border border-border hover:border-foreground/30 transition-colors"
            >
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span>View resume</span>
            </button>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-muted-foreground hover:text-foreground transition-colors"
              title={`Copy ${profile.email}`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-brand" />
                  <span className="text-brand">Email copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[200px] sm:max-w-none">
                    {profile.email}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Quiet Text Social Links */}
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] font-medium text-muted-foreground">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors underline decoration-border underline-offset-4 hover:decoration-brand"
            >
              GitHub <ArrowDownRight className="w-3.5 h-3.5 -rotate-90" />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors underline decoration-border underline-offset-4 hover:decoration-brand"
            >
              LinkedIn <ArrowDownRight className="w-3.5 h-3.5 -rotate-90" />
            </a>
            <a
              href={profile.medium}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors underline decoration-border underline-offset-4 hover:decoration-brand"
            >
              Medium <ArrowDownRight className="w-3.5 h-3.5 -rotate-90" />
            </a>
            <a
              href={profile.npm}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors underline decoration-border underline-offset-4 hover:decoration-brand"
            >
              npm <ArrowDownRight className="w-3.5 h-3.5 -rotate-90" />
            </a>
          </div>
        </motion.div>

        {/* Right: Framed Warm Portrait (looks human, personal, editorial) */}
        <motion.div
          initial={{ opacity: 0, y: 16, rotate: 0 }}
          animate={{ opacity: 1, y: 0, rotate: 1.25 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[290px] sm:max-w-[320px] lg:max-w-none"
        >
          <figure className="group bg-card p-3 pb-4 rounded-2xl border border-border shadow-[0_8px_30px_rgba(28,25,23,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.4)] transition-transform duration-300 lg:hover:-rotate-1">
            <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-xl bg-muted">
              <Image
                src="/resume/jashwant_photo.webp"
                alt="Portrait of Jashwant Rana"
                fill
                sizes="(max-width: 1024px) 320px, 340px"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                priority
              />
            </div>
            <figcaption className="mt-3 px-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{profile.title}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-brand" />
                Dehradun
              </span>
            </figcaption>
          </figure>
        </motion.div>
      </div>

      {/* Calm Hairline Quick Facts Strip */}
      <div className="mt-12 sm:mt-16 pt-7 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8">
        {highlights.map((item) => (
          <div key={item.label} className="flex sm:flex-col items-baseline sm:items-start justify-between gap-2">
            <span className="portfolio-serif text-xl sm:text-2xl text-foreground">
              {item.value}
            </span>
            <span className="text-[13px] text-muted-foreground text-right sm:text-left">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Compact Human "Now" Note */}
      <div className="mt-7 pt-6 border-t border-border/70 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
        <div className="flex items-center gap-2 shrink-0">
          <span className="portfolio-mono text-[11px] uppercase tracking-[0.14em] text-brand font-medium">
            Now
          </span>
          <span className="portfolio-mono text-[11px] text-muted-foreground">
            · {nowNote.updated}
          </span>
        </div>
        <p className="text-[14px] leading-[1.65] text-muted-foreground max-w-2xl">
          {nowNote.text}
        </p>
      </div>
    </section>
  );
}
