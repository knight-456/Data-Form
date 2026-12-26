import { howIWork, revealClass, skillGroups } from "../data";
import { SectionHeading } from "./section-heading";
import { GithubCalendar } from "./github-calendar";

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 border-t border-border scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Toolkit & Open Source"
        title="Tools I reach for daily"
        description="React, Next.js, TypeScript, and React Native sit at the center. Everything else is there to keep products fast and dependable."
      />

      {/* Open editorial columns */}
      <div
        className={`${revealClass} mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4`}
      >
        {skillGroups.map((group) => (
          <div key={group.title} className="pt-4 border-t border-border">
            <h3 className="text-sm font-semibold text-foreground">
              {group.title}
            </h3>
            <ul className="mt-3.5 space-y-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="text-[14px] text-muted-foreground leading-snug"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Real live GitHub Contributions + Active Repositories */}
      <div className={`${revealClass} mt-12`}>
        <GithubCalendar />
      </div>

      {/* How I work strip */}
      <div
        className={`${revealClass} mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8`}
      >
        <p className="portfolio-mono text-[11px] uppercase tracking-[0.14em] text-brand">
          How I work
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {howIWork.map((item) => (
            <div key={item.title}>
              <h3 className="portfolio-serif text-lg font-normal text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-muted-foreground">
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
