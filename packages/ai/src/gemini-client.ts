import { SYSTEM_PROMPTS } from "./prompts.js";

export type TChatMessage = {
  role: "user" | "model" | "system";
  content: string;
};

export type TAiResponse = {
  text: string;
  source: "google-gemini-free" | "btl-local-ai";
  model: string;
  estimatedTokens: number;
};

export type TGeneratedTaskDraft = {
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  tags: string[];
  source: "google-gemini-free" | "btl-local-ai";
};

function getModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
}

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function buildGeminiContents(userQuery: string, history: TChatMessage[]) {
  const mappedHistory = history
    .filter((m) => m.role === "user" || m.role === "model")
    .slice(-12)
    .map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    }));

  return [
    ...mappedHistory,
    {
      role: "user" as const,
      parts: [{ text: userQuery }],
    },
  ];
}

/**
 * Multi-turn AI Generator for Beyond The Limits.
 * Uses Google Gemini API (configurable via GEMINI_MODEL) when GEMINI_API_KEY is set,
 * or BTL Local Intelligence Engine when offline.
 */
export async function askBtlAi(
  userQuery: string,
  history: TChatMessage[] = [],
  apiKey?: string
): Promise<TAiResponse> {
  const activeKey = apiKey || process.env.GEMINI_API_KEY;
  const model = getModelName();

  if (activeKey) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPTS.BTL_ASSISTANT }],
          },
          contents: buildGeminiContents(userQuery, history),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof responseText === "string" && responseText.trim()) {
          return {
            text: responseText,
            source: "google-gemini-free",
            model,
            estimatedTokens:
              estimateTokens(userQuery) +
              estimateTokens(responseText) +
              history.reduce((sum, m) => sum + estimateTokens(m.content), 0),
          };
        }
      }
    } catch (err) {
      console.warn("[BTL AI] Gemini API call failed, falling back to BTL Local Engine:", err);
    }
  }

  const localText = getBtlLocalResponse(userQuery, history.length);
  return {
    text: localText,
    source: "btl-local-ai",
    model: "btl-local-rules",
    estimatedTokens: estimateTokens(userQuery) + estimateTokens(localText),
  };
}

/**
 * Structured task ticket generator returning validated task fields.
 */
export async function generateStructuredTask(
  prompt: string,
  apiKey?: string
): Promise<TGeneratedTaskDraft> {
  const activeKey = apiKey || process.env.GEMINI_API_KEY;
  const model = getModelName();

  if (activeKey) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPTS.TASK_GENERATOR }],
          },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof raw === "string") {
          const parsed = JSON.parse(raw) as Partial<TGeneratedTaskDraft>;
          const allowedPriorities = new Set(["LOW", "MEDIUM", "HIGH", "URGENT"]);
          const priority =
            typeof parsed.priority === "string" && allowedPriorities.has(parsed.priority.toUpperCase())
              ? (parsed.priority.toUpperCase() as TGeneratedTaskDraft["priority"])
              : "MEDIUM";
          if (parsed.title && parsed.title.trim()) {
            return {
              title: parsed.title.trim().slice(0, 140),
              description: (parsed.description || prompt).trim().slice(0, 2000),
              priority,
              tags: Array.isArray(parsed.tags)
                ? parsed.tags.filter((t): t is string => typeof t === "string").slice(0, 4)
                : ["AI Generated"],
              source: "google-gemini-free",
            };
          }
        }
      }
    } catch (err) {
      console.warn("[BTL AI] Structured task generation fell back to local parser:", err);
    }
  }

  return parseLocalTaskDraft(prompt);
}

/**
 * Streams AI chunks through a callback (SSE-ready).
 */
export async function streamBtlAi(
  userQuery: string,
  history: TChatMessage[],
  onChunk: (chunk: string) => void,
  apiKey?: string
): Promise<{ source: "google-gemini-free" | "btl-local-ai"; model: string }> {
  const activeKey = apiKey || process.env.GEMINI_API_KEY;
  const model = getModelName();

  if (activeKey) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${activeKey}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPTS.BTL_ASSISTANT }],
          },
          contents: buildGeminiContents(userQuery, history),
        }),
      });

      if (res.ok && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr || jsonStr === "[DONE]") continue;
            try {
              const event = JSON.parse(jsonStr);
              const text = event?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (typeof text === "string" && text.length > 0) {
                onChunk(text);
              }
            } catch {
              // ignore partial SSE JSON
            }
          }
        }
        return { source: "google-gemini-free", model };
      }
    } catch (err) {
      console.warn("[BTL AI] Gemini stream failed, using local fallback:", err);
    }
  }

  const fullText = getBtlLocalResponse(userQuery, history.length);
  const words = fullText.split(/(\s+)/);
  for (let i = 0; i < words.length; i += 4) {
    onChunk(words.slice(i, i + 4).join(""));
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
  return { source: "btl-local-ai", model: "btl-local-rules" };
}

function parseLocalTaskDraft(prompt: string): TGeneratedTaskDraft {
  const cleaned = prompt.trim().replace(/\s+/g, " ");
  const lower = cleaned.toLowerCase();

  let priority: TGeneratedTaskDraft["priority"] = "MEDIUM";
  if (/(urgent|critical|asap|p0|outage|blocker)/.test(lower)) priority = "URGENT";
  else if (/(high|important|p1|security|crash|production)/.test(lower)) priority = "HIGH";
  else if (/(low|minor|nice to have|p3|cleanup|polish)/.test(lower)) priority = "LOW";

  const tagMap: Array<[RegExp, string]> = [
    [/(android|ios|mobile|react native|workmanager|expo)/, "Mobile"],
    [/(api|express|endpoint|backend|webhook|rest)/, "API"],
    [/(db|postgres|sql|drizzle|migration|schema)/, "Database"],
    [/(auth|jwt|cookie|rbac|security|login)/, "Auth"],
    [/(ui|design|tailwind|modal|responsive|kanban)/, "UI"],
    [/(ai|gemini|prompt|stream|llm)/, "AI"],
    [/(test|playwright|e2e|unit)/, "Testing"],
  ];

  const tags = tagMap
    .filter(([pattern]) => pattern.test(lower))
    .map(([, tag]) => tag)
    .slice(0, 3);
  if (tags.length === 0) tags.push("AI Generated");

  const title = cleaned.length > 100 ? `${cleaned.slice(0, 97).trim()}…` : cleaned;
  const description = [
    `Scope: ${cleaned}`,
    "Acceptance criteria:",
    "- Implement following BTL domain-modular architecture (AGENTS.md).",
    "- Validate inputs with shared @repo/contracts Zod schemas.",
    "- Verify build, type-check, and runtime behavior.",
  ].join("\n");

  return { title, description, priority, tags, source: "btl-local-ai" };
}

function getBtlLocalResponse(query: string, turnCount = 0): string {
  const q = query.toLowerCase();
  const contextNote = turnCount > 0 ? `\n\n*(Continuing conversation — ${turnCount} prior message${turnCount === 1 ? "" : "s"} included.)*` : "";

  if (q.includes("architecture") || q.includes("system") || q.includes("monorepo")) {
    return `### 🏛️ Beyond The Limits (BTL) Monorepo Architecture
BTL is engineered as a unified, domain-modular enterprise platform:
- **Frontend**: \`apps/web\` (Next.js 16 App Router, React 19, Tailwind CSS v4).
- **Backend**: \`apps/api\` (Express v1 with vertical-slice modules under \`src/modules/<domain>/\`).
- **Database**: \`@repo/db\` (Drizzle ORM + PostgreSQL with per-module tables & repositories).
- **Auth & Contracts**: \`@repo/auth\` (HS256 JWT + HttpOnly cookies + scrypt + RBAC) and \`@repo/contracts\` (shared Zod schemas).
- **AI Engine**: \`@repo/ai\` (Gemini multi-turn + structured tasks + SSE streaming with local fallback).${contextNote}`;
  }

  if (q.includes("experience") || q.includes("resume") || q.includes("jashwant")) {
    return `### 👤 Jashwant Rana — Senior Frontend & React Native Developer
- **Experience**: 4+ years building production mobile & web applications.
- **Published Play Store Apps**: LeadsForce Attendance, LeadsForce360, Winish Trends.
- **Open-Source npm Packages**: \`rbac-manager\`, \`create-devblueprint\`.
- **Key Focus**: Offline-first architectures, clean monorepo design, and resilient UI systems.${contextNote}`;
  }

  if (q.includes("task") || q.includes("ticket") || q.includes("create")) {
    const draft = parseLocalTaskDraft(query);
    return `### 📋 Suggested Task Ticket
- **Title**: ${draft.title}
- **Priority**: ${draft.priority}
- **Tags**: ${draft.tags.join(", ")}

Use the **AI Task Generator** bar on BTL Tasks (or **Convert to Task** in BTL Docs) to persist this directly via \`POST /api/v1/ai/generate-task\`.${contextNote}`;
  }

  if (q.includes("doc") || q.includes("summarize") || q.includes("document")) {
    return `### 📄 BTL Docs Executive Summary
1. **Modular Enterprise Suite**: Products, Docs, Drive, Tasks, Calendar, and Analytics share one org-scoped PostgreSQL backend.
2. **Verified Security**: HS256 JWT HttpOnly sessions with refresh rotation, RBAC enforcement, and SHA-256 hashed API keys.
3. **Engineering Standard**: Every domain owns its own table, repository, controller, and routes for easy extraction.${contextNote}`;
  }

  return `### 🤖 BTL AI Assistant
I can help you explore **Beyond The Limits (BTL)**! Try asking:
- **"Explain BTL Architecture"** — Overview of the modular monorepo & Express API v1.
- **"Summarize Jashwant's Experience"** — Production web, mobile, and open-source highlights.
- **"Create a Task Ticket"** — Generate a structured task draft.
- **"Summarize BTL Docs"** — Executive summary of the suite.${contextNote}`;
}
