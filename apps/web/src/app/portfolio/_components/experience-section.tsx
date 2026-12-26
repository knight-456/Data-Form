"use client";

import { education, experience, revealClass } from "../data";
import { SectionHeading } from "./section-heading";

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 border-t border-border scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Experience"
        title="Where I've been building"
        description="Four-plus years working across field operations software, multi-tenant SaaS platforms, healthcare workflows, and B2C commerce."
      />

      <div className="mt-10 divide-y divide-border border-y border-border">
        {experience.map((job, index) => (
          <article
            key={`${job.company}-${job.period}-${job.id}`}
            className={`${revealClass} py-7 sm:py-8 grid gap-4 md:grid-cols-[200px_1fr] md:gap-10`}
            style={{ transitionDelay: `${index * 60}ms` }}
          >
            {/* Left Date & Place Column */}
            <div className="min-w-0">
              <p className="portfolio-mono text-xs text-muted-foreground">
                {job.period}
              </p>
              <p className="mt-1 text-xs text-muted-foreground/80">
                {job.location}
              </p>
            </div>

            {/* Right Role & Points */}
            <div className="min-w-0">
              <h3 className="portfolio-serif text-xl sm:text-[1.4rem] font-normal text-foreground leading-snug">
                {job.role}
              </h3>
              <p className="mt-0.5 text-sm font-medium text-brand">
                {job.company}
              </p>

              <ul className="mt-4 space-y-2.5">
                {job.points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-3 text-[14.5px] leading-[1.65] text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[10px] w-1.5 h-[1.5px] bg-border shrink-0"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        {/* Education row styled calmly in the same resume ledger */}
        <article
          className={`${revealClass} py-7 sm:py-8 grid gap-4 md:grid-cols-[200px_1fr] md:gap-10`}
        >
          <div>
            <p className="portfolio-mono text-xs text-muted-foreground">
              {education.period}
            </p>
            <p className="mt-1 text-xs text-muted-foreground/80">
              {education.location}
            </p>
          </div>
          <div>
            <p className="portfolio-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Education
            </p>
            <h3 className="portfolio-serif mt-1 text-xl font-normal text-foreground">
              {education.degree}
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {education.school}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
