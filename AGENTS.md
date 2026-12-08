# AGENTS.md — BOOKVERSE Repository Engineering Contract

> Read this file and all documents in `docs/` before writing any code, creating migrations, or modifying architecture.

---

## 1. Project Identity & Scope Rules

- **Codename:** `BOOKVERSE` is an internal working codename. **Never** invent or hardcode a final public brand name; always source display brand strings from `packages/config`.
- **Target Platforms:**
  - `apps/web`: Next.js App Router + TypeScript (Vercel)
  - `apps/mobile`: Expo + React Native + TypeScript (Expo EAS for iOS & Android)
  - Backend: Shared Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions)
- **MVP Scope Discipline:** Follow `docs/PRD.md` and `docs/IMPLEMENTATION_PLAN.md`. Do **not** introduce voice/video rooms, AI chatbots, vector databases, ML recommendation engines, or extra microservices.

---

## 2. Monorepo & Architecture Rules

1. **Package Manager & Task Runner:** Use `pnpm` workspaces + Turborepo (`turbo.json`). Do not mix `npm` or `yarn` lockfiles.
2. **Platform UI Separation:**
   - `apps/web` renders React DOM / Next.js UI.
   - `apps/mobile` renders React Native / Expo UI.
   - **Never** import `react-dom`, `next/*`, `react-native`, or `expo-*` inside `packages/*`.
3. **Shared Code Ownership:**
   - Put tokens, env schemas, constants in `packages/config`.
   - Put TypeScript domain models, enums, and pure utilities in `packages/shared`.
   - Put all Zod schemas in `packages/validation` and reuse them identically across client forms, Next.js server handlers, and Supabase Edge Functions.
   - Put typed Supabase queries, cursor pagination, and RPC/Edge callers in `packages/api`.

---

## 3. Security & PDF Non-Negotiables

1. **Zero Client Service Role:** Never place `SUPABASE_SERVICE_ROLE_KEY` in `apps/web` browser bundles (`NEXT_PUBLIC_*`) or `apps/mobile` (`EXPO_PUBLIC_*`).
2. **RLS on Every Table:** Every table in `public` must enable Row Level Security and have corresponding `pgTAP` tests in `supabase/tests/`. Never bypass RLS by disabling it or exposing admin views to `anon`/`authenticated`.
3. **Private-by-Default PDFs:**
   - All PDFs must upload to the private `book-pdfs-private` bucket.
   - **Never** create a public storage bucket for user-uploaded PDFs.
   - **Never** allow client-side updates to `book_files.status`, `book_files.reviewed_by`, `profiles.role`, or `profiles.is_suspended`.
   - Every PDF upload requires mandatory `legal_basis`, `license_name`, `rights_statement`, and `attestation_accepted_at`, plus server-side `%PDF-` magic byte, MIME, and `100 MB` (`104857600` bytes) size verification.
   - Approved PDFs must be served only to authenticated users via controlled Edge Function (`/pdf-access`) issuing short-lived expiring signed URLs (`120s`) for online access only (no offline PDF caching in MVP). Note that previously issued signed URLs remain usable until their short expiration; revocation/takedown blocks all subsequent URL issuance.
4. **Sanitize User Content:** Never use `dangerouslySetInnerHTML` with unsanitized user-generated content (`reviews`, `posts`, `post_comments`, `messages`, `direct_messages`, `profiles.bio`).

---

## 4. Database & Migration Discipline

- All schema changes must be authored as forward-only SQL migrations in `supabase/migrations/`.
- After modifying migrations, regenerate TypeScript database types in `packages/shared` and update `docs/DATABASE_SCHEMA.md` and `docs/SECURITY.md` if contracts change.
- Use `SECURITY DEFINER` helper functions (`SET search_path = public`) for recursive membership checks (`is_community_member`, `has_community_role`, `is_platform_moderator`, `is_blocked_between`).
- Enforce keyset/cursor pagination (`created_at`, `id`) for feeds, chat messages, DMs, and notifications—avoid `OFFSET` pagination on large streams.

---

## 5. Visual & Design System Rules

- Follow `docs/DESIGN_SYSTEM.md`:
  - Deep charcoal surfaces (`#0E0F12`, `#16181D`, `#1E2128`)
  - Warm ivory typography (`#F2EDE4`, `#B8B1A6`)
  - Restrained antique brass (`#C89B54`) & muted sage (`#7B9E89`) accents
  - Serif typography (`Newsreader` / `Literata`) for book titles, quotes, and editorial headers; clean sans-serif (`Inter`) for UI controls, chat, and metadata.

---

## 6. Verification & Definition of Done

Before marking any implementation task complete:
1. Run `pnpm typecheck`, `pnpm lint`, and `pnpm test`.
2. For database/policy changes, run `supabase test db` (pgTAP RLS suite).
3. For Edge Function or PDF security changes, verify both positive and negative authorization paths (unauthenticated, regular member, uploader, moderator, blocked user).
4. Keep `docs/` synchronized with any schema, route, or security contract change.

---

## 7. Key Documentation Index

- Product Requirements: [docs/PRD.md](docs/PRD.md)
- System Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Database Schema: [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)
- Security & RLS Strategy: [docs/SECURITY.md](docs/SECURITY.md)
- User Flows: [docs/USER_FLOWS.md](docs/USER_FLOWS.md)
- Implementation Plan & Testing: [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)
- Design System: [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
