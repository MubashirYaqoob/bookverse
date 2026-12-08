# BOOKVERSE — Monorepo Foundation

> **Status:** Milestone 0 (Technical Foundation Only)  
> **Internal Codename:** `BOOKVERSE` *(Final public brand name is undecided.)*

BOOKVERSE is a cross-platform intellectual social reading platform built with a shared TypeScript monorepo supporting Web (`Next.js`), iOS & Android (`Expo React Native`), and a single shared `Supabase` backend.

---

## Technology Stack

- **Monorepo:** `pnpm` workspaces + Turborepo
- **Web (`apps/web`):** Next.js App Router, TypeScript, Tailwind CSS, `shadcn/ui`, Lucide icons (hosted on Vercel)
- **Mobile (`apps/mobile`):** Expo, Expo Router, React Native, TypeScript, React Native `StyleSheet` mapped from shared tokens (built with Expo EAS)
- **Shared Packages:**
  - `@bookverse/config`: Brand codename placeholder, constants, design tokens, and Zod environment schemas
  - `@bookverse/shared`: Core domain types, enums, and pagination/API result contracts
  - `@bookverse/validation`: Shared Zod validation schemas
  - `@bookverse/api`: Typed Supabase client factory placeholder
- **Backend (`supabase/`):** Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions)

---

## Folder Structure

```text
bookverse/
├── apps/
│   ├── web/                # Next.js App Router web app
│   └── mobile/             # Expo React Native app (iOS & Android)
├── packages/
│   ├── config/             # Shared constants, tokens, and env parsers
│   ├── shared/             # Shared TypeScript types and contracts
│   ├── validation/         # Shared Zod schemas
│   └── api/                # Shared Supabase client & API placeholders
├── supabase/
│   ├── migrations/         # Empty in Milestone 0 (SQL starts in Milestone 1)
│   ├── functions/          # Empty in Milestone 0 (Edge Functions start in Milestone 3)
│   ├── config.toml         # Local Supabase CLI configuration
│   └── .env.example        # Server-only secret template
├── docs/                   # Product, Architecture, Schema, Security & Design specs
├── AGENTS.md               # Repository engineering contract
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
└── tsconfig.base.json
```

---

## Prerequisites

- **Node.js:** `>= 20.x`
- **pnpm:** `>= 9.x`
- **Supabase CLI** *(optional in Milestone 0; required for Milestone 1+ local DB & RLS tests)*
- **iOS/Android tooling** *(Xcode on macOS for iOS simulator, Android Studio emulator, or Expo Go)*

---

## Installation

```bash
pnpm install
```

---

## Development Commands

```bash
# Run web dev server
pnpm dev:web

# Run Expo mobile dev server
pnpm dev:mobile

# Run all workspace checks
pnpm typecheck
pnpm lint
pnpm build
```

---

## Environment Setup

Copy the example environment templates and supply your own Supabase project values (never commit `.env`, `.env.local`, or real secrets):

1. **Web (`apps/web/.env.local`)** from `apps/web/.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_BRAND_CODENAME`
2. **Mobile (`apps/mobile/.env`)** from `apps/mobile/.env.example`:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_APP_SCHEME`
   - `EXPO_PUBLIC_EAS_PROJECT_ID` *(optional for local Expo dev; required for EAS builds)*
3. **Supabase Edge Functions (`supabase/.env`)** from `supabase/.env.example`:
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only secret; **never** expose in `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*`)*
   - `MAX_PDF_UPLOAD_BYTES` (`104857600`)
   - `PDF_SIGNED_URL_TTL_SECONDS` (`120`)
   - `COMMUNITY_MEDIA_SIGNED_URL_TTL_SECONDS` (`300`)

---

## Architecture & Specification Docs

See [AGENTS.md](AGENTS.md) and `docs/` (`PRD.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `SECURITY.md`, `USER_FLOWS.md`, `IMPLEMENTATION_PLAN.md`, `DESIGN_SYSTEM.md`).
