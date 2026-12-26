"use client";

import React from "react";
import { testimonials, revealClass } from "../data";
import { SectionHeading } from "./section-heading";

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 border-t border-border scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Kind Words"
        title="From people I've worked with"
        description="Notes from leads, backend teammates, and engineers I've mentored along the way."
      />

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {testimonials.map((item, idx) => (
          <figure
            key={item.id}
            className={`${revealClass} flex flex-col justify-between pt-6 border-t border-border`}
            style={{ transitionDelay: `${idx * 60}ms` }}
          >
            <blockquote className="portfolio-serif italic text-[17px] sm:text-[18px] leading-[1.6] text-foreground/90">
              &ldquo;{item.quote}&rdquo;
            </blockquote>

            <figcaption className="mt-5 flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-muted border border-border text-foreground text-xs font-medium flex items-center justify-center shrink-0">
                {item.initials}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {item.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {item.role} · {item.relationship}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
