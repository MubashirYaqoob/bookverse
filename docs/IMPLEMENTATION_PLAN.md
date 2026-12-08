# Implementation Plan, Testing Strategy & Milestones — BOOKVERSE

> **Execution Principle:** Build a secure, vertically complete MVP before introducing advanced features. Every milestone ends with verifiable acceptance criteria and automated tests.

---

## 1. Shared Packages Breakdown

| Package | Responsibilities | Allowed Dependencies |
|---|---|---|
| `packages/config` | Brand codename placeholder (`BOOKVERSE`), environment Zod parsers, platform constants (file size limits, pagination limits), design tokens (`colors`, `spacing`, `radii`, `typographyScale`) | `zod` |
| `packages/shared` | TypeScript domain interfaces, status enums (`book_file_status`, `community_role`, etc.), error code taxonomy, date/number/slug formatters | `@bookverse/config` |
| `packages/validation` | Zod schemas for Auth, Onboarding, Profile/Settings, Book/Review/Shelf, PDF Rights Declaration, Community/Channel/Message, Post/Comment, DM, Report/Moderation | `zod`, `@bookverse/shared` |
| `packages/api` | Typed Supabase query builders, cursor pagination utilities, RPC wrappers (`get_or_create_dm_conversation`, people discovery), Edge Function HTTP callers | `@supabase/supabase-js`, `@bookverse/shared`, `@bookverse/validation` |

> **Strict Boundary Rule:** None of `packages/*` may import `react-dom`, `next/*`, `react-native`, or `expo-*`.

---

## 2. Development Milestones

### Milestone 0: Monorepo Scaffold & Tooling Foundation
- **Deliverables:**
  - Initialize `pnpm` workspaces + `turbo.json`, root `tsconfig.base.json`, ESLint, Prettier.
  - Scaffold `packages/config`, `packages/shared`, `packages/validation`, `packages/api`.
  - Scaffold `apps/web` (Next.js App Router + Tailwind + dark editorial theme CSS variables) and `apps/mobile` (Expo + Expo Router + `expo-font` + `expo-secure-store`).
  - Initialize `supabase/` CLI config and CI workflow skeleton.
- **Exit Criteria:** `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` succeed cleanly across empty shells.

### Milestone 1: Core Database Schema, RLS & Auth Flows
- **Deliverables:**
  - Sequential SQL migrations for Identity, Books, Communities, Social, Direct Messages, and System tables + helper functions + triggers (`handle_new_user`, rating aggregates, block-to-unfollow trigger).
  - Storage buckets (`book-pdfs-private`, `avatars`, `book-covers`, `community-media`) and Storage RLS policies.
  - `supabase/seed.sql` with curated `interests` and `genres`.
  - Web Auth (`@supabase/ssr`, middleware, Email/Password + Google OAuth + Apple OAuth, `/login`, `/signup`, `/auth/callback`, `/onboarding`).
  - Mobile Auth (`expo-secure-store`, PKCE deep links, Email/Password + Google OAuth + native Apple Sign-In, `(auth)/*`, onboarding).
- **Exit Criteria:**
  - pgTAP RLS test suite passes for anonymous (public catalog/community read-only), regular user, moderator, and blocked user roles.
  - Web and Mobile users can sign up, complete onboarding, edit profiles/settings, and persist sessions across reloads/restarts.

### Milestone 2: Digital Library, Shelves, Reviews & Book Requests
- **Deliverables:**
  - Catalog search (PostgreSQL FTS `search_vector` + genre/PDF filters) and Book Detail views on Web & Mobile.
  - System shelves (`Want to Read`, `Currently Reading`, `Completed`, `Favourites`) + custom shelf CRUD + `progress_percent`.
  - 1–5 star ratings & written reviews (`reviews`) with trigger-maintained aggregates.
  - Community `book_requests` creation, upvoting, and fulfillment linking.
- **Exit Criteria:**
  - Users can search books, manage shelves (public/private), submit/edit reviews, and upvote book requests on both Web and Mobile.

### Milestone 3: Authorized PDF Publishing, Moderation & Reader
- **Deliverables:**
  - Supabase Edge Functions: `pdf-upload-init`, `pdf-finalize`, `pdf-access`, `moderate-item`.
  - Web & Mobile PDF upload wizard with mandatory legal basis declaration & attestation.
  - Moderator Dashboard (`/admin/moderation` on Web) to inspect pending PDFs via temporary signed URLs and approve/reject/revoke/takedown.
  - Controlled online-only PDF reading experience (`/books/[slug]/read/[fileId]` on Web; `books/reader/[fileId]` on Mobile) using short-lived (`120s`) signed URLs (no offline caching in MVP).
- **Exit Criteria:**
  - Server rejects non-PDF files (spoofed MIME / invalid `%PDF-` magic bytes) and files exceeding `100 MB` (`104857600` bytes).
  - Unapproved, rejected, and revoked PDFs return `403` to non-moderators; logged-out visitors cannot invoke `/pdf-access`.
  - Revoking an approved PDF denies all subsequent `/pdf-access` read/download requests immediately (while any previously issued signed URL expires within `120s`).

### Milestone 4: People Discovery, Follow Graph & Social Feed
- **Deliverables:**
  - People Discovery (`/discover` & `(tabs)/discover`) powered by shared `user_interests` overlap query.
  - Follow/unfollow actions, `user_blocks` enforcement, and profile visibility controls.
  - Chronological Following Feed (`/feed` & `(tabs)/feed`) with post types (`general`, `recommendation`, `review_share`, `quote`), `post_book_links`, comments, and reactions.
- **Exit Criteria:**
  - Blocked users disappear immediately from feeds, profiles, and people suggestions; follows between blocked pairs are deleted.
  - Chronological feed cursor pagination works without duplicates or skipped items.

### Milestone 5: Communities & Realtime Text Channels
- **Deliverables:**
  - Public and private community creation, discovery, and membership (`owner`, `admin`, `moderator`, `member`).
  - Channel management (`text` vs `announcement`) and invitation links/acceptance (`community_invitations`).
  - Realtime chat powered by PostgreSQL + Supabase Realtime (`postgres_changes`), message replies, emoji reactions, reconnect catch-up query, and community moderation (delete message, mute/remove member).
- **Exit Criteria:**
  - Messages sent from Web appear in Mobile in < 500 ms (and vice versa).
  - Non-moderator members are blocked by RLS from posting in `announcement` channels.
  - Private community messages are unreadable by non-members.

### Milestone 6: Direct Messaging, Notifications & Push
- **Deliverables:**
  - 1:1 DM creation via `get_or_create_dm_conversation` RPC enforcing `user_blocks` and `allow_dms_from`.
  - Realtime DM inbox and conversation threads on Web & Mobile.
  - In-app `notifications` feed + Realtime unread badge + Mobile `push_tokens` registration and `dispatch-push` Edge Function.
- **Exit Criteria:**
  - DM privacy settings (`everyone`, `followers` [default], `mutuals`, `nobody`) and block checks pass automated RPC & RLS tests.
  - Notifications trigger reliably on follow, comment, DM, invite, and PDF moderation outcome.

### Milestone 7: Hardening, QA, Performance & Launch Readiness
- **Deliverables:**
  - Complete Report & Moderation queue coverage for all `report_target_type` entities.
  - Security audit (secret scan, RLS audit, signed URL TTL verification, XSS sanitization audit).
  - End-to-end Playwright suite (Web) + Mobile E2E smoke suite + EAS preview/production build verification + Vercel production deployment check.
- **Exit Criteria:** All acceptance tests, security checks, and performance targets pass with zero P0/P1 defects.

---

## 3. Comprehensive Testing Strategy

| Layer | Tooling | Scope & Must-Test Cases |
|---|---|---|
| **Unit & Schema Tests** | `Vitest` | `packages/validation` Zod edge cases (username regex, legal basis required fields, quote/post bounds), `packages/shared` formatters, `packages/api` pagination helpers. |
| **Database & RLS Tests** | `Supabase CLI` + `pgTAP` | Positive & negative RLS assertions for every table across `anon`, `authenticated`, `moderator`, `admin`, `community_member`, and `blocked` contexts; trigger correctness (`handle_new_user`, rating averages, block follow-cleanup). |
| **Edge Function Tests** | `Deno.test` + local Supabase | PDF magic-byte validation (`%PDF-` vs fake `.pdf`), size limit rejection, SHA-256 blocklist rejection, signed URL issuance gated on `status = 'approved'`, takedown revocation immediacy. |
| **Web E2E Tests** | `Playwright` | Signup → onboarding → shelf management → PDF upload (remains hidden) → moderator approval → reader access → takedown → community chat → follow & feed → report/block. |
| **Mobile Unit & E2E** | `Jest` + `RNTL` + `Maestro` | `SecureStore` session adapter, deep-link auth callback, onboarding, shelf picker, community realtime message round-trip, push token registration mock. |

---

## 4. Genuinely Unresolved Decisions (Require Stakeholder Sign-Off Before Release)

All core MVP technical and product boundaries are now locked (`BOOKVERSE` codename, Email/Password + Google + Apple auth, `100 MB` max PDF size, online-only PDF access, 1:1 DMs in MVP defaulting to `followers`, public read-only catalog/community browsing, Supabase dev SMTP with configurable production SMTP, and private pending moderation for all PDF uploads). Only operational/release-level items remain open:

1. **Final Public Brand Name, Domain & Store Identifiers:** `BOOKVERSE` remains an internal codename; final public name, domain, and iOS Bundle ID / Android Application ID remain undecided (tracked via `packages/config`).
2. **OAuth Provider Credentials Provisioning:** Google Cloud OAuth Client IDs/Secrets and Apple Developer Program Team ID / Services ID / `.p8` key must be provisioned before Milestone 1 OAuth integration testing.
3. **Production Custom SMTP Provider:** Initial development uses Supabase Auth built-in SMTP; select the production SMTP provider (e.g., Resend, Postmark, Amazon SES) before production launch.
4. **Moderation Staffing & SLA:** Define who holds initial `moderator`/`admin` platform roles and the target review turnaround SLA for `pending_review` PDFs.
5. **Post-MVP PDF Watermarking:** Confirm whether dynamic per-user PDF watermarking will be prioritized in a post-MVP phase (out of scope for initial MVP).
