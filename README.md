# Beyond The Limits (BTL) 🚀

A unified enterprise product ecosystem platform — your gateway to limitless possibilities.

## Vision

Beyond The Limits is an enterprise-grade platform housing multiple SaaS applications under one roof, operating like Google Workspace or Microsoft 365. Each product is designed to work seamlessly together while maintaining its own unique functionality, shared database schemas, and unified AI copilot capabilities.

---

## Shipped Products & Ecosystem

- 🤖 **BTL AI Copilot** (`@repo/ai`) — 100% Free Google Gemini 1.5 Flash API + Local Zero-Cost Intelligence Engine with streaming copilot drawer.
- ☁️ **BTL Drive** (`/storage`) — Enterprise cloud file storage suite with quota visualizer meter, drag & drop chunked upload modal, in-browser preview drawer, and encrypted share link generator.
- 📄 **BTL Docs** (`/documents`) — Google Docs-style document editor with formatting toolbar and inline AI action buttons (`✨ AI Summarize`, `✨ Fix Grammar`).
- 📋 **BTL Tasks** (`/tasks`) — Linear/Trello-style Kanban board (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`) with natural language AI Task Generator.
- 📦 **BTL Products** (`/product`) — SaaS product catalog & inventory management suite with stock status alerts and sales analytics.
- 💼 **BTL Portfolio** (`/portfolio`) — Interactive executive showcase featuring 3D Phone Mockup Simulator, Command Palette CLI (`Ctrl+K`), Systems Architecture Selector, PWA Offline Service Worker, 3-Card Testimonial Loop, Metrics Scorecard, and Code Diff Viewer.
- 📱 **BTL Mobile App** (`apps/mobile`) — React Native Expo cross-platform mobile package consuming shared `@repo/ai` and `@repo/db`.

---

## Monorepo Architecture

```
Beyond The Limits (Turborepo)
├── apps/
│   ├── web/          # Next.js 15 App Router & SaaS Suites (/portfolio, /storage, /documents, /tasks, /product)
│   ├── admin/        # System Administration Portal
│   ├── api/          # Node REST & WebSocket Services
│   └── mobile/       # React Native Expo Mobile App
└── packages/
    ├── ai/           # @repo/ai (100% Free Google Gemini API + BTL Local Engine)
    ├── db/           # @repo/db (Enterprise Schemas, btlDb CRUD Service & Seed Data)
    ├── ui/           # @repo/ui (Shared Component System)
    └── auth/         # @repo/auth (Multi-Tenant Authentication)
```

---

## Getting Started

```bash
# 1. Install workspace dependencies
npm install

# 2. Run all applications in development mode
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to explore the BTL platform.

---

## Tech Stack & Highlights

- **Framework**: Next.js 15 App Router & React Native (Expo)
- **Monorepo**: Turborepo orchestration with workspace packages (`@repo/ai`, `@repo/db`, `@repo/ui`)
- **AI Gateway**: 100% Free Google Gemini 1.5 Flash API + BTL Local Engine
- **Styling**: Tailwind CSS v4 with dynamic CSS Variable theme switcher (Light, Dark, Cobalt Blue)
- **State & Data**: Redux Toolkit & Shared Persistence REST APIs (`/api/btl/*`)
