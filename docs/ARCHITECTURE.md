# System Architecture — BOOKVERSE

> **Monorepo Stack:** `pnpm` workspaces + Turborepo  
> **Clients:** Next.js App Router (`apps/web` on Vercel) + Expo React Native (`apps/mobile` via Expo EAS)  
> **Shared Backend:** Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions)

---

## 1. High-Level System Topology

```mermaid
flowchart TD
    Web["apps/web\nNext.js App Router (Vercel)"]
    Mobile["apps/mobile\nExpo React Native (iOS & Android)"]

    subgraph SharedPackages["Shared Workspace Packages"]
        Config["packages/config\nEnv schemas, brand config, tokens"]
        Shared["packages/shared\nDomain types, state enums, utilities"]
        Validation["packages/validation\nZod schemas (client & server)"]
        API["packages/api\nTyped Supabase queries & RPC wrappers"]
    end

    subgraph Supabase["Shared Supabase Backend"]
        Auth["Supabase Auth\nJWT, PKCE, OAuth"]
        Postgres["PostgreSQL + RLS\nCore relational data & FTS"]
        Realtime["Supabase Realtime\nPostgres Changes & Presence"]
        Storage["Supabase Storage\nPrivate PDF buckets & media buckets"]
        Edge["Supabase Edge Functions\nPDF validation, signed URLs, moderation, push"]
    end

    Web --> SharedPackages
    Mobile --> SharedPackages
    Web -->|"SSR Cookies / Server Actions / Route Handlers"| Auth
    Web -->|"Anon key + User JWT (RLS)"| Postgres
    Web -->|"WebSocket"| Realtime
    Web -->|"Controlled Upload / Download"| Edge
    Mobile -->|"SecureStore + PKCE Deep Link"| Auth
    Mobile -->|"Anon key + User JWT (RLS)"| Postgres
    Mobile -->|"WebSocket"| Realtime
    Mobile -->|"Controlled Upload / Download"| Edge
    Edge -->|"Service Role (Server-only)"| Postgres
    Edge -->|"Service Role (Server-only)"| Storage
```

### Key Architectural Invariants
1. **Strict Platform UI Separation:** Web uses React DOM / Next.js App Router; Mobile uses React Native / Expo Router. **Zero** DOM components or React Native primitives are placed in shared packages.
2. **Single Backend Truth:** Web and Mobile authenticate against the exact same Supabase project and hit identical PostgreSQL tables, RLS policies, RPCs, and Edge Functions.
3. **Zero Frontend Service Role:** `SUPABASE_SERVICE_ROLE_KEY` is restricted exclusively to Supabase Edge Functions (and optional trusted server-only Next.js admin/webhook endpoints if needed, though consolidating privileged operations inside Supabase Edge Functions keeps both Web and Mobile symmetric).

---

## 2. Monorepo & Workspace Structure

```text
bookverse/
├── apps/
│   ├── web/                        # Next.js App Router + TypeScript (Vercel)
│   │   ├── src/
│   │   │   ├── app/                # App Router routes, layouts, RSCs, route handlers
│   │   │   ├── components/         # Web-specific UI components
│   │   │   ├── lib/supabase/       # createBrowserClient / createServerClient / middleware
│   │   │   └── styles/             # Tailwind + CSS variables from packages/config
│   │   └── next.config.ts
│   └── mobile/                     # Expo + React Native + TypeScript (EAS Build)
│       ├── app/                    # Expo Router file-based navigation
│       ├── src/
│       │   ├── components/         # Native iOS/Android components
│       │   ├── lib/supabase.ts     # Async/SecureStore-backed Supabase client
│       │   ├── hooks/              # Realtime, push token registration, haptic helpers
│       │   └── theme/              # Native theme mapped from packages/config
│       └── app.config.ts
├── packages/
│   ├── config/                     # @bookverse/config: brand placeholders, constants, design tokens, env parsers
│   ├── shared/                     # @bookverse/shared: TypeScript domain models, enums, error types, formatters
│   ├── validation/                 # @bookverse/validation: Zod schemas shared by forms, Route Handlers & Edge Functions
│   └── api/                        # @bookverse/api: typed Supabase query builders, pagination helpers, RPC callers
├── supabase/
│   ├── config.toml                 # Local Supabase CLI config
│   ├── migrations/                 # Sequential SQL migrations (tables, indexes, functions, RLS)
│   ├── seed.sql                    # Deterministic genres, interests, test fixtures
│   ├── tests/                      # pgTAP / SQL RLS verification tests
│   └── functions/                  # Deno Edge Functions (pdf-upload-init, pdf-finalize, pdf-access, moderate-item, dispatch-push)
├── docs/                           # Architecture, PRD, Schema, Security, User Flows, Plan, Design System
├── AGENTS.md                       # AI coding agent & developer repository contract
├── package.json                    # pnpm workspace root scripts
├── pnpm-workspace.yaml
└── turbo.json                      # Turborepo task dependency graph
```

### Package Dependency Graph
- `@bookverse/config` → *(zero internal workspace dependencies)*
- `@bookverse/shared` → `@bookverse/config`
- `@bookverse/validation` → `@bookverse/shared`
- `@bookverse/api` → `@bookverse/shared`, `@bookverse/validation`
- `apps/web` → `@bookverse/api`, `@bookverse/validation`, `@bookverse/shared`, `@bookverse/config`
- `apps/mobile` → `@bookverse/api`, `@bookverse/validation`, `@bookverse/shared`, `@bookverse/config`

### Turborepo Pipeline (`turbo.json`)
- `typecheck`: depends on `^typecheck`
- `lint`: depends on `^lint`
- `test`: depends on `^build` (or source checks)
- `build`: depends on `^build`

---

## 3. Authentication & Session Architecture

### 3.1 Supported Providers & Configuration Requirements
MVP authentication supports **Email/Password**, **Google OAuth**, and **Apple OAuth** via Supabase Auth using **PKCE**:

| Provider | Web Configuration (`apps/web`) | Mobile Configuration (`apps/mobile`) | Supabase Auth Requirements |
|---|---|---|---|
| **Email / Password** | Standard sign-up/sign-in with email verification | Standard sign-up/sign-in with deep-link confirmation | Supabase Auth Email provider enabled; initial dev uses Supabase built-in SMTP; production SMTP provider configurable in Dashboard |
| **Google OAuth** | Web OAuth 2.0 Client ID + Secret; authorized redirect URI `${NEXT_PUBLIC_APP_URL}/auth/callback` | Google OAuth via `expo-auth-session` / WebBrowser PKCE redirecting to `bookverse://auth/callback` (or native Google Sign-In ID token flow) | Enable Google provider in Supabase Auth; register Supabase callback URL `https://<project-ref>.supabase.co/auth/v1/callback` in Google Cloud Console |
| **Apple OAuth** | Apple Developer Services ID, Team ID, Key ID, and `.p8` private key; return URL configured to Supabase callback | Native `expo-apple-authentication` (`signInWithIdToken` with SHA-256 nonce) on iOS (mandatory under App Store Review Guideline 4.8 when offering Google Sign-In) + OAuth PKCE on Android/Web | Enable Apple provider in Supabase Auth; configure Services ID + Bundle ID (`client_id` list) and `.p8` key rotation |

### 3.2 Web (`apps/web`)
- Uses `@supabase/ssr` with **PKCE** flow and HTTP-only/secure cookies synchronized between:
  - Browser client (`createBrowserClient`)
  - Server Components & Server Actions (`createServerClient`)
  - Next.js Middleware (`middleware.ts`) refreshing expired access tokens before rendering protected routes.
- OAuth callback route: `/auth/callback` exchanges the PKCE `code` for a session cookie and redirects to `/onboarding` (if `profiles.onboarding_completed = false`) or `/feed`.

### 3.3 Mobile (`apps/mobile`)
- Uses `@supabase/supabase-js` configured with:
  - `flowType: 'pkce'`
  - Custom `storage` adapter backed by `expo-secure-store` (encrypting refresh/access tokens in iOS Keychain / Android Keystore; chunked if token payload exceeds 2KB SecureStore limit).
  - `detectSessionInUrl: false` + explicit `expo-linking` deep-link handler (`bookverse://auth/callback`) calling `supabase.auth.exchangeCodeForSession(code)`.
- `AppState` listener calls `supabase.auth.startAutoRefresh()` when foregrounded and `stopAutoRefresh()` when backgrounded.

### 3.4 Post-Signup Database Bootstrap
- A PostgreSQL `AFTER INSERT ON auth.users` trigger (`handle_new_user()`) atomically creates:
  1. `profiles` row (`onboarding_completed = false`, temporary unique fallback handle until user chooses one in onboarding).
  2. `user_settings` row with secure defaults (`allow_dms_from = 'followers'`, `profile_visibility = 'public'`).
  3. Four default system `shelves` (`want_to_read`, `currently_reading`, `completed`, `favourites`).

### 3.5 Transactional Email Strategy
- **Initial Development:** Uses Supabase Auth's built-in SMTP service (rate-limited for dev/test).
- **Production:** Custom SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SENDER`) are configured in the Supabase Auth dashboard so the email provider remains swappable without code changes.

---

## 4. PDF Publishing & Distribution Lifecycle

All PDFs are **private by default**. There is **no public bucket** for user-uploaded PDFs.

### 4.1 Storage Bucket Topology
| Bucket Name | Visibility | Purpose | Access Mechanism |
|---|---|---|---|
| `book-pdfs-private` | **Private** | All uploaded PDFs (`pending_review`, `approved`, `rejected`, `revoked`) | Controlled Edge Functions issuing short-lived signed URLs after DB authorization checks |
| `avatars` | Public-read (size/MIME restricted) | User profile avatars | Path-scoped RLS: `{user_id}/*` writable only by owner |
| `book-covers` | Public-read (moderated/admin or book creator) | Book cover thumbnails (`jpg`/`png`/`webp`) | Path-scoped RLS + server MIME validation |
| `community-media` | Public-read or Private per community | Community icons/banners | Community owner/admin RLS |

### 4.2 End-to-End PDF Lifecycle

```mermaid
sequenceDiagram
    actor Uploader
    participant Client as Web / Mobile Client
    participant Edge as Supabase Edge Function
    participant Storage as Private Storage (book-pdfs-private)
    participant DB as PostgreSQL (book_files)
    actor Moderator

    Uploader->>Client: Fill book metadata + legal basis + select PDF
    Client->>Edge: POST /pdf-upload-init (Zod-validated metadata & file size)
    Edge->>DB: Insert book_files (status = 'uploading', legal_basis, license)
    Edge-->>Client: Return signed upload URL (path: uploads/{user_id}/{file_id}.pdf)
    Client->>Storage: PUT binary PDF to signed upload URL
    Client->>Edge: POST /pdf-finalize (file_id)
    Edge->>Storage: Download header bytes & inspect metadata
    Edge->>Edge: Verify MIME, magic bytes (%PDF-), size <= MAX_PDF_BYTES, SHA-256 hash
    alt Invalid File
        Edge->>Storage: Delete invalid object
        Edge->>DB: Mark failed / delete record
        Edge-->>Client: 422 Validation Error
    else Valid PDF
        Edge->>DB: Update status = 'pending_review', sha256, size_bytes, page_count (if parsed)
        Edge->>DB: Insert audit_events ('pdf.submitted')
        Edge-->>Client: 200 Pending Moderation
    end

    Moderator->>Edge: GET /pdf-access?file_id=... (Moderator JWT)
    Edge->>DB: Verify moderator/admin role
    Edge->>Storage: Generate 120s signed URL
    Edge-->>Moderator: Temporary signed URL for inspection
    Moderator->>Edge: POST /moderate-item (approve or reject + notes)
    Edge->>DB: Update book_files.status = 'approved' | 'rejected' + moderation_records + audit_events

    Note over Client,Storage: Public / Reader Access (only after approval)
    Client->>Edge: GET /pdf-access?file_id=... (Authenticated User JWT)
    Edge->>DB: Check book_files.status = 'approved' & user not blocked/suspended
    Edge->>Storage: Create 120s expiring signed URL
    Edge-->>Client: Return short-lived signed URL
```

### 4.3 Private Bucket Rationale & Signed URL Expiration Semantics
1. **Authorization Before Every Issuance:** Keeping approved PDFs in `book-pdfs-private` ensures every read/download request passes through `/pdf-access`, which re-verifies `book_files.status = 'approved'`, user authentication, and rate limits before issuing a signed URL.
2. **Signed URL Expiration Caveat (Important):** In standard Supabase Storage, **a previously issued signed URL cannot be revoked early once generated**—it remains usable until its TTL expires. To minimize exposure after a takedown or revocation (`status = 'revoked'` or `'taken_down'`), `/pdf-access` enforces a short expiration (`120s`), and all **subsequent** `/pdf-access` requests are immediately denied (`403`).
3. **Online Authenticated Access Only (MVP):** Offline PDF caching on Web or Mobile is out of scope for MVP; authenticated readers stream/view via short-lived signed URLs without persistent offline device storage.

---

## 5. Realtime Messaging & Notification Architecture

### 5.1 Community Chat Channels
- **Persistence First:** Sending a message executes a standard authenticated `INSERT` into `public.messages` (validated by Zod + RLS checking community membership and channel write permissions, e.g., blocking non-moderators from `announcement` channels).
- **Live Fanout:** Clients subscribe to Supabase Realtime `postgres_changes` filtered to `channel_id=eq.<uuid>` for `INSERT`, `UPDATE`, and `DELETE` on `messages` and `message_reactions`.
- **Optimistic UI & Reconnect:**
  - Client generates a client-side `client_nonce` (optional UUID) or matches optimistic state cleanly on `INSERT` confirmation.
  - On WebSocket reconnect (`CHANNEL_ERROR` / foreground resume), client fetches missed messages using `created_at > last_seen_timestamp` cursor pagination.

### 5.2 Direct Messaging (1:1 Private Conversations)
- Stored in `conversations`, `conversation_members`, and `direct_messages`.
- Creating or messaging a 1:1 conversation invokes a PostgreSQL RPC `get_or_create_dm_conversation(target_user_id)` (`SECURITY DEFINER` with strict checks):
  - Requires authenticated caller (`auth.uid()`).
  - Verifies caller is not blocked by target and has not blocked target (`user_blocks`).
  - Checks target's `user_settings.allow_dms_from` (`everyone`, **`followers` [default]**, `mutuals`, `nobody`). Under the default `'followers'` setting, only users who follow `target_user_id` can initiate a new conversation.
  - Returns existing conversation if one already exists between the pair, preventing duplicate 1:1 threads.
- Subscribed via Realtime `postgres_changes` scoped by `conversation_id=eq.<uuid>`.

### 5.3 Notifications & Push Delivery
- In-app `notifications` rows are created via database triggers or trusted Edge Functions on social/moderation events.
- Web & Mobile subscribe to `notifications` `postgres_changes` filtered to `user_id=eq.<current_user_id>`.
- Mobile registers Expo push tokens in `push_tokens`. An asynchronous Edge Function (`dispatch-push`) triggered via Database Webhook sends Expo Push Notifications when `notifications` rows are inserted (respecting `user_settings` toggles).

---

## 6. Route Map (Web) & Screen Map (Mobile)

### 6.1 Web Route Map (`apps/web/src/app`)
| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Editorial landing page (redirect to `/feed` if authenticated) |
| `/login`, `/signup`, `/auth/callback` | Public | Authentication & PKCE callback |
| `/onboarding` | Auth (incomplete profile) | Username, display name, bio, interests selection |
| `/feed` | Auth | Chronological following feed, post composer, quick shelves |
| `/library` | Public (read-only) / Auth | Book catalog search, genre filters, verified PDF filter |
| `/books/[slug]` | Public (read-only) / Auth | Book details, authors, shelves picker (Auth), ratings/reviews (read Public, write Auth), approved PDF status (read/download requires Auth) |
| `/books/[slug]/read/[fileId]` | Auth | Distraction-free online PDF reader using short-lived (`120s`) signed URL |
| `/books/upload` | Auth | Authorized PDF upload (max 100 MB) + legal basis declaration wizard |
| `/requests` | Public (read-only) / Auth | Community book requests list (public browse; upvote & create require Auth) |
| `/shelves` | Auth | Personal system & custom shelves manager |
| `/communities` | Public (read-only) / Auth | Discover public communities (public browse) + user's joined communities (Auth) |
| `/communities/[slug]` | Conditional (Public read-only / Member write) | Public communities readable by logged-out visitors; posting/joining restricted communities requires Auth |
| `/communities/[slug]/settings` | Community Admin/Owner | Roles, invitations, channel management, moderation |
| `/discover` | Auth | People discovery (shared-interest suggestions) & search |
| `/u/[username]` | Conditional (Visibility + Blocks) | User profile, interests, public shelves, reviews, posts, follow/block |
| `/messages` | Auth | Direct messages inbox |
| `/messages/[conversationId]` | Auth (Participant) | 1:1 realtime conversation thread |
| `/notifications` | Auth | Activity notifications feed |
| `/settings` | Auth | Profile, privacy (`allow_dms_from`, visibility), notification settings |
| `/admin/moderation` | Moderator / Admin | Pending PDF review queue, user reports queue, takedown actions |

### 6.2 Mobile Screen Map (`apps/mobile/app`)
- **`(auth)` Stack:** `welcome` (offers Sign In/Sign Up plus Guest Browse to public library & public communities), `login` (Email/Password, Google, Apple), `signup`, `onboarding`
- **`(tabs)` Bottom Tabs:**
  1. `feed` — Chronological following feed + compose FAB (Auth required; prompts sign-in for guests)
  2. `library` — Search, genre filters, Catalog (public browse) + My Shelves / Requests (Auth for personal shelves & creating/upvoting requests)
  3. `communities` — Public communities (public browse) & joined communities (Auth required to post or join restricted communities)
  4. `discover` — People suggestions & user/book search (Auth required for people discovery/following)
  5. `profile` — Current user profile, shelves shortcut, settings gear (Auth required)
- **Shared Modal / Stack Screens:**
  - `books/[id]` — Book detail, reviews (public read), shelf bottom sheet (Auth), Read PDF button (Auth required)
  - `books/reader/[fileId]` — Online-only authenticated PDF viewer (`120s` signed URL; no offline caching in MVP)
  - `books/upload` — Document picker + legal basis declaration flow
  - `communities/[id]` — Channel list & community info
  - `communities/channel/[channelId]` — Realtime chat screen
  - `messages/index` & `messages/[conversationId]` — DM inbox & thread
  - `notifications` — Notifications list
  - `u/[username]` — User profile, follow/unfollow, block/report
  - `settings` — Account, privacy, push notification preferences

---

## 7. Environment Variable Specification

### 7.1 Web (`apps/web/.env.local`)
| Variable | Scope | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | Supabase anonymous/publishable key (safe with RLS) |
| `NEXT_PUBLIC_APP_URL` | Client & Server | Canonical web URL for OAuth redirects |
| `NEXT_PUBLIC_BRAND_CODENAME` | Client & Server | Configurable display codename (`BOOKVERSE`) until final brand chosen |

### 7.2 Mobile (`apps/mobile/.env`)
| Variable | Scope | Description |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Mobile Client | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Mobile Client | Supabase anonymous/publishable key |
| `EXPO_PUBLIC_APP_SCHEME` | Mobile Client | Deep link URI scheme (`bookverse`) |
| `EXPO_PUBLIC_EAS_PROJECT_ID` | Mobile Build | Expo EAS project UUID for push tokens & builds |

### 7.3 Supabase Edge Functions (`supabase/.env` / Secrets)
| Variable | Scope | Description |
|---|---|---|
| `SUPABASE_URL` | Edge Runtime (Auto) | Supabase project URL |
| `SUPABASE_ANON_KEY` | Edge Runtime (Auto) | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only Secret** | Privileged key for private storage signing, moderation & audit logging |
| `MAX_PDF_UPLOAD_BYTES` | Edge Runtime | Max allowed PDF size (`104857600` for 100 MB) |
| `PDF_SIGNED_URL_TTL_SECONDS` | Edge Runtime | Short-lived download/read URL TTL (e.g., `120`) |
| `EXPO_ACCESS_TOKEN` | Edge Runtime (Optional) | Optional Expo Push API token for enhanced push security |
