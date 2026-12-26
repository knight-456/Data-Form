import { memo } from "react";

export const BackgroundElements = memo(function BackgroundElements() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[-2] overflow-hidden"
    >
      {/* Ultra-subtle warm paper radial wash at top — calm and human, zero neon orbs */}
      <div
        className="absolute inset-x-0 top-0 h-[560px] opacity-60 dark:opacity-35"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% -10%, var(--pf-accent-soft), transparent 70%)",
        }}
      />
    </div>
  );
});
