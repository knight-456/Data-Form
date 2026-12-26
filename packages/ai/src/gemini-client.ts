import { SYSTEM_PROMPTS } from "./prompts.js";

export type TChatMessage = {
  role: "user" | "model" | "system";
  content: string;
};

export type TAiResponse = {
  text: string;
  source: "google-gemini-free" | "btl-local-ai";
};

/**
 * 100% Free AI Generator for Beyond The Limits
 * Uses Google Gemini 1.5 Flash API Free Tier when GEMINI_API_KEY is available,
 * or BTL Local Intelligence Engine when offline.
 */
export async function askBtlAi(
  userQuery: string,
  history: TChatMessage[] = [],
  apiKey?: string
): Promise<TAiResponse> {
  const activeKey = apiKey || process.env.GEMINI_API_KEY;

  // 1. If 100% Free Google Gemini API Key is available
  if (activeKey) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${activeKey}`;

      const contents = [
        {
          role: "user",
          parts: [{ text: `${SYSTEM_PROMPTS.BTL_ASSISTANT}\n\nUser Question: ${userQuery}` }],
        },
      ];

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents }),
      });

      if (res.ok) {
        const data = await res.json();
        const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (responseText) {
          return {
            text: responseText,
            source: "google-gemini-free",
          };
        }
      }
    } catch (err) {
      console.warn("[BTL AI] Google Gemini Free API call failed, falling back to BTL Local Engine:", err);
    }
  }

  // 2. 100% Free Local BTL Intelligence Engine (Zero API Cost Fallback)
  return {
    text: getBtlLocalResponse(userQuery),
    source: "btl-local-ai",
  };
}

/**
 * High-speed local response fallback for BTL platform queries
 */
function getBtlLocalResponse(query: string): string {
  const q = query.toLowerCase();

  if (q.includes("architecture") || q.includes("system") || q.includes("monorepo")) {
    return `### 🏛️ Beyond The Limits (BTL) Monorepo Architecture
BTL is engineered as a unified enterprise product platform housing multiple SaaS suites:
- **Framework**: Next.js 15 App Router + Redux Toolkit + Tailwind CSS v4.
- **Monorepo Tools**: Turborepo orchestrating \`apps/web\`, \`apps/admin\`, \`apps/api\`.
- **Shared Packages**: \`@repo/ui\` (Design System), \`@repo/auth\` (Multi-Tenant Auth), \`@repo/ai\` (100% Free AI Engine).
- **Core Engineering**: Offline-first SQLite persistence, WorkManager native bridges, WebSocket live telemetry, Haversine location deduplication, and Idempotency Keys.`;
  }

  if (q.includes("experience") || q.includes("resume") || q.includes("jashwant")) {
    return `### 👤 Jashwant Rana — Senior Frontend & React Native Developer
- **Experience**: 4+ years building production mobile & web applications.
- **Published Play Store Apps**:
  1. **LeadsForce Attendance**: Field worker tracking, background location sync, 1K+ downloads.
  2. **LeadsForce360**: Full CRM for field sales operations.
  3. **Winish Trends**: High-performance E-commerce shopping app.
- **Key Metrics**: <350ms cold-start latency, 99.8% crash-free session rate, 40% memory footprint reduction.`;
  }

  if (q.includes("task") || q.includes("ticket") || q.includes("create")) {
    return `### 📋 BTL Task Ticket Generated
- **Title**: Optimize Background Location Sync Engine
- **Priority**: HIGH
- **Component**: \`apps/mobile\` & \`apps/api\`
- **Details**: Implement Haversine distance thresholding (<15m) and Client Idempotency Keys to prevent duplicate ping submissions over 3G/4G networks.`;
  }

  if (q.includes("doc") || q.includes("summarize") || q.includes("document")) {
    return `### 📄 BTL Docs Executive Summary
1. **Unified Enterprise Suite**: BTL combines Products, Docs, Drive, Analytics, and AI under one login context.
2. **Dynamic Styling**: Real-time CSS Variable theme switcher across light, dark, and custom themes.
3. **Engineering Standard**: Zero-trust multi-tenant authentication and modular component isolation.`;
  }

  return `### 🤖 BTL AI Assistant
I can help you explore **Beyond The Limits (BTL)**! Here are some things you can ask me:
- **"Explain BTL Architecture"** — Overview of Turborepo, packages, and Next.js 15 apps.
- **"Summarize Jashwant's Experience"** — Highlights of 4+ years in React, React Native, and published apps.
- **"Create a Task Ticket"** — Demo task generation for BTL Tasks.
- **"What products are in BTL?"** — Overview of BTL Docs, BTL Drive, BTL Products, and BTL Analytics.`;
}
