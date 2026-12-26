import { memo, type ReactNode } from "react";

export const SectionHeading = memo(function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  compact = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  index?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? ""
          : "reveal-on-scroll opacity-0 translate-y-4 transition-all duration-700 ease-out data-[animate=true]:opacity-100 data-[animate=true]:translate-y-0"
      }
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-2xl">
          <p className="portfolio-mono text-[11px] font-medium uppercase tracking-[0.14em] text-brand">
            {eyebrow}
          </p>
          <h2 className="portfolio-serif mt-2.5 text-[1.95rem] sm:text-[2.45rem] font-normal leading-[1.12] tracking-[-0.02em] text-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-3 text-[15px] leading-[1.65] text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
});
