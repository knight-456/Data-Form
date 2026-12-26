"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, ArrowRight, Check, Palette, Boxes, Rocket } from "lucide-react";
import { useTheme } from "next-themes";

const steps = [
  {
    id: 0,
    title: "Welcome to Beyond The Limits 🚀",
    subtitle: "Your enterprise product ecosystem is ready. Let's personalize your workspace.",
    icon: Sparkles,
  },
  {
    id: 1,
    title: "Choose Your Theme",
    subtitle: "Pick the appearance that suits your workflow. You can change this anytime in Settings.",
    icon: Palette,
  },
  {
    id: 2,
    title: "Explore the Product Suite",
    subtitle: "BTL ships with powerful SaaS tools built into your workspace — all accessible from the sidebar.",
    icon: Boxes,
  },
  {
    id: 3,
    title: "You're All Set!",
    subtitle: "Your BTL workspace is configured. Start building, managing, and scaling beyond the limits.",
    icon: Rocket,
  },
];

const productHighlights = [
  { name: "BTL Docs", desc: "Rich Text + Inline AI actions" },
  { name: "BTL Drive", desc: "100 GB Cloud File Storage" },
  { name: "BTL Tasks", desc: "Kanban Board + AI Generator" },
  { name: "BTL Analytics", desc: "Revenue & BI Dashboard" },
  { name: "BTL AI Copilot", desc: "100% Free Gemini API" },
  { name: "BTL Developer Portal", desc: "API Keys & Webhooks" },
];

export function BtlOnboardingTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const { setTheme } = useTheme();

  useEffect(() => {
    const hasSeenTour = localStorage.getItem("btl-onboarding-completed");
    if (!hasSeenTour) {
      setIsOpen(true);
    }
  }, []);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      localStorage.setItem("btl-onboarding-completed", "true");
      setIsOpen(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("btl-onboarding-completed", "true");
    setIsOpen(false);
  };

  if (!isOpen) return null;

  const step = steps[currentStep];
  const Icon = step.icon;

  return (
    <div className="fixed inset-0 z-[9999999] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md" />

      <div className="relative z-10 w-full max-w-lg bg-card border border-border/80 rounded-[32px] p-8 shadow-[0_30px_80px_rgba(0,0,0,0.6)] space-y-6 text-center">
        {/* Step Progress Dots */}
        <div className="flex items-center justify-center gap-2">
          {steps.map((s, idx) => (
            <div
              key={s.id}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                idx === currentStep
                  ? "bg-brand w-6 rounded-full"
                  : idx < currentStep
                  ? "bg-brand/40"
                  : "bg-border"
              }`}
            />
          ))}
        </div>

        {/* Step Icon */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-3xl bg-brand/10 border border-brand/20 text-brand flex items-center justify-center">
            <Icon className="w-8 h-8" />
          </div>
        </div>

        {/* Step Content */}
        <div className="space-y-2">
          <h2 className="text-xl font-black text-foreground">{step.title}</h2>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed">{step.subtitle}</p>
        </div>

        {/* Step-Specific Content */}
        {currentStep === 1 && (
          <div className="flex justify-center gap-3 py-2">
            {[
              { id: "light", label: "Light", emoji: "☀️" },
              { id: "dark", label: "Dark", emoji: "🌙" },
              { id: "system", label: "System", emoji: "💻" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className="px-5 py-3 rounded-2xl bg-muted/50 border border-border/50 hover:border-brand/40 hover:bg-brand/10 text-xs font-bold text-foreground transition-all cursor-pointer"
              >
                <span className="text-lg block mb-1">{opt.emoji}</span>
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {currentStep === 2 && (
          <div className="grid grid-cols-2 gap-2 text-left py-2">
            {productHighlights.map((p) => (
              <div key={p.name} className="p-3 rounded-xl bg-muted/40 border border-border/30">
                <span className="text-xs font-bold text-foreground">{p.name}</span>
                <p className="text-[10px] text-muted-foreground font-medium mt-0.5">{p.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            Skip Tour
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-brand text-primary-foreground font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
          >
            <span>{currentStep === steps.length - 1 ? "Get Started" : "Next"}</span>
            {currentStep === steps.length - 1 ? (
              <Check className="w-4 h-4" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
