"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { systems, revealClass } from "../data";
import { SectionHeading } from "./section-heading";

export function SystemsSection() {
  const [expanded, setExpanded] = useState<string | null>(systems[0]?.name ?? null);

  return (
    <section
      id="systems"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 border-t border-border scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Systems & Architecture"
        title="Larger systems behind the UI"
        description="Click any project to inspect how data moves across clients, gateways, real-time sockets, and storage."
      />

      <div className="mt-10 divide-y divide-border border-y border-border">
        {systems.map((system, index) => {
          const isOpen = expanded === system.name;
          return (
            <div
              key={system.name}
              className={`${revealClass}`}
              style={{ transitionDelay: `${index * 60}ms` }}
            >
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : system.name)}
                aria-expanded={isOpen}
                className="w-full cursor-pointer py-6 sm:py-7 text-left flex items-start justify-between gap-6 group"
              >
                <div className="min-w-0">
                  <p className="portfolio-mono text-[11px] uppercase tracking-[0.12em] text-brand">
                    {system.meta}
                  </p>
                  <h3 className="portfolio-serif mt-1.5 text-xl sm:text-[1.6rem] font-normal text-foreground group-hover:text-brand transition-colors">
                    {system.name}
                  </h3>
                  <p className="mt-2 max-w-2xl text-[14.5px] leading-[1.65] text-muted-foreground">
                    {system.detail}
                  </p>
                </div>

                <span
                  className={`mt-2 p-2 rounded-full border border-border text-muted-foreground group-hover:text-foreground group-hover:border-foreground/30 transition-transform duration-200 shrink-0 ${
                    isOpen ? "rotate-180 text-brand border-brand/40" : ""
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key={`${system.name}-panel`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-7">
                      {/* Pipeline breadcrumb */}
                      <div className="rounded-2xl bg-card border border-border p-5 sm:p-6">
                        <p className="portfolio-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground mb-4">
                          Data flow
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-foreground mb-6">
                          {system.dataFlow.split("→").map((step, i, arr) => (
                            <React.Fragment key={step.trim()}>
                              <span className="px-2.5 py-1 rounded-md bg-muted border border-border/70 font-medium">
                                {step.trim()}
                              </span>
                              {i < arr.length - 1 && (
                                <ArrowRight className="w-3.5 h-3.5 text-brand shrink-0" />
                              )}
                            </React.Fragment>
                          ))}
                        </div>

                        {/* Nodes Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {system.nodes.map((node, nodeIdx) => (
                            <motion.div
                              key={node.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.04 + nodeIdx * 0.035, duration: 0.22 }}
                              className="rounded-xl border border-border/80 bg-background/60 p-3.5"
                            >
                              <p className="portfolio-mono text-[10px] uppercase tracking-wider text-brand">
                                {node.type}
                              </p>
                              <p className="mt-1 text-[13.5px] font-medium text-foreground">
                                {node.label}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground leading-snug">
                                {node.role}
                              </p>
                            </motion.div>
                          ))}
                        </div>

                        <div className="mt-5 pt-4 border-t border-border/70 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                          {system.keyTech.map((tech) => (
                            <span key={tech} className="portfolio-mono">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
