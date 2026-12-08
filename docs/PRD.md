# Product Requirements Document (PRD) — BOOKVERSE

> **Status:** Draft v1.0 (Pre-Implementation Architecture Phase)  
> **Internal Codename:** `BOOKVERSE` *(Final public brand name is undecided; do not treat `BOOKVERSE` as the final public-facing brand.)*  
> **Platforms:** Web (Next.js App Router), iOS & Android (Expo React Native)  
> **Backend:** Shared Supabase Platform (PostgreSQL, Auth, Storage, Realtime, Edge Functions)

---

## 1. Product Vision & Positioning

BOOKVERSE is a hybrid intellectual social platform that unifies digital reading, authorized knowledge distribution, and thoughtful community discourse in one place.

- **Target Audience:** Avid readers, university students, academic researchers, lifelong learners, and intellectually curious individuals seeking high-signal book discovery and discussion.
- **Core Value Proposition:** Most platforms split book cataloging (passive lists), document libraries (no community), and social networks (noisy feeds). BOOKVERSE brings them together around a focused intellectual loop.
- **Core Product Loop:**

```
Discover  ──►  Read  ──►  Discuss  ──►  Connect
   ▲                                       │
   └───────────────────────────────────────┘
```

1. **Discover:** Browse curated genres, search books and authors, explore book requests, and discover people with overlapping intellectual interests.
2. **Read:** Organize personal reading shelves, inspect ratings and reviews, and read or download rights-verified, moderation-approved PDF works.
3. **Discuss:** Publish posts, quotes, and book reviews; participate in structured intellectual communities with topic channels and real-time discussions.
4. **Connect:** Follow thoughtful readers and researchers (asymmetric follow/unfollow model), exchange direct messages, and receive relevant notifications.

---

## 2. Finalized Product Decisions

| Area | Finalized Decision |
|---|---|
| **Brand Name** | `BOOKVERSE` is an internal codename only. The final public brand name is undecided and must remain configurable in `packages/config`. |
| **Authentication** | Email/password, Google OAuth, and Apple OAuth via Supabase Auth (PKCE). |
| **Public vs. Auth Access** | Logged-out visitors can browse public books, book details, public reviews, and public communities. Authentication is required for PDF downloads/reading, PDF uploads, posting, commenting, reacting, shelf management, following, messaging, and joining restricted communities. |
| **Social Graph Model** | Asymmetric **follow / unfollow** model (not mutual friend requests). |
| **Direct Messaging** | 1:1 Direct Messaging is included in MVP. Default `allow_dms_from` privacy is **followers only** (only followers can initiate conversations with a user; configurable by each user). |
| **PDF Distribution Policy** | Public/platform distribution is permitted **only** for works with a verified legal basis: Public Domain, compatible Creative Commons license, Author-Owned, or Explicit Permission. Maximum upload size: **100 MB**. Online authenticated access only (no offline PDF caching in MVP). |
| **Transactional Email** | Supabase Auth built-in SMTP for initial development; production custom SMTP provider kept configurable. |
| **Target Platforms** | Responsive Web (`apps/web`) plus native iOS and Android (`apps/mobile`). |
| **Visual Identity** | Premium dark editorial aesthetic: deep charcoal surfaces, warm ivory typography, restrained brass/amber/sage accents, serif book headings, clean sans-serif UI text. |
| **Delivery Scope** | Complete, usable, security-hardened MVP before advanced features. |
| **UI Sharing Strategy** | Platform-native UI implementations for Web and Mobile; share TypeScript types, Zod validation, API helpers, and domain logic across packages. |

---

## 3. Scope & MVP Boundaries

### 3.1 In Scope for MVP
1. **Authentication & Onboarding:** Email/password, Google OAuth, and Apple OAuth signup/login, session persistence on web and mobile, guided onboarding (username, display name, bio, minimum interest selection).
2. **Profiles & People Discovery:** Public/private profile controls, favorite books & authors showcase, shared-interest people suggestions (SQL-based overlap scoring), follow/unfollow, user blocking.
3. **Digital Library & Catalog:** Book catalog, full-text search (title, author, ISBN, description), genre filtering, author pages, book details, ratings & written reviews, personal shelves (`want_to_read`, `currently_reading`, `completed`, `favourites`, plus user-created custom shelves), and community book requests.
4. **Authorized PDF Upload, Moderation & Reading:** Private-by-default upload (max 100 MB), mandatory legal-basis declaration, server-side file validation, moderation queue (`pending_review` → `approved` / `rejected` / `revoked` / `taken_down`), online-only authenticated access via short-lived expiring signed URLs, reporting & takedown workflow.
5. **Communities & Realtime Text Chat:** Public and private (invite-only) communities, RBAC (`owner`, `admin`, `moderator`, `member`), announcement and text channels, persistent PostgreSQL messages, Supabase Realtime live messaging, emoji reactions, invitations, and channel/community moderation.
6. **Social Feed & Notifications:** Posts (general thoughts, book recommendations, review shares, quotes with optional book links), comments, reactions, chronological following feed, and in-app + mobile push notifications.
7. **Direct Messaging (1:1 Private Conversations):** Persistent 1:1 conversations included in MVP with Realtime delivery, respecting user block lists and `allow_dms_from` privacy settings (default: followers-only initiation).
8. **Trust, Safety & Moderation:** User-submitted reports (books, PDFs, posts, comments, messages, communities, users), block enforcement across feeds/search/DMs, moderation review records, and immutable audit events.

### 3.2 Explicitly Excluded from Initial MVP
- Offline PDF caching or persistent local device downloads on mobile (online authenticated access only)
- Voice or video chat rooms (WebRTC / LiveKit)
- AI chatbot, AI summaries, or LLM assistants
- Vector databases, embeddings, or ML/AI recommendation engines
- Algorithmic "For You" ranking feeds (MVP feed is strictly chronological from followed accounts + own posts)
- Separate microservices outside Supabase + Next.js Route Handlers / Edge Functions

---

## 4. Functional Module Requirements

### Module A: Authentication, Onboarding & Profiles
- **FR-A1:** Users can register and sign in via Email/Password, Google OAuth, or Apple OAuth via Supabase Auth.
- **FR-A2:** New users complete an onboarding flow setting `username` (unique, lowercase alphanumeric + underscores), `display_name`, optional `avatar`, and selecting 3–10 `interests`.
- **FR-A3:** Profiles display bio, interests, favourite books/authors, public shelves (respecting privacy settings), follower/following counts, and recent posts/reviews.
- **FR-A4:** Users can configure privacy and notification preferences in `user_settings` (e.g., `profile_visibility`, `allow_dms_from` defaulting to `'followers'`, `show_reading_activity`, notification toggles).
- **FR-A5:** Blocking a user (`user_blocks`) immediately hides their content, prevents follows/DMs/mentions, and revokes existing follow relationships in both directions.

### Module B: Digital Library, Shelves, Reviews & Book Requests
- **FR-B1:** Catalog lists books with title, subtitle, synopsis, publication year, language, ISBN (optional), cover image, linked `authors`, and `genres`.
- **FR-B2:** Users can search books by title, author name, or ISBN and filter by genre, availability of an approved PDF, or minimum rating.
- **FR-B3:** Every user automatically receives four system shelves (`Want to Read`, `Currently Reading`, `Completed`, `Favourites`) and can create/rename/delete custom shelves (`is_system = false`), each optionally public or private.
- **FR-B4:** Users can submit one rating (1–5 integer stars) and optional text review per book, with aggregate `average_rating` and `ratings_count` maintained consistently.
- **FR-B5:** Users can submit **Book Requests** (`book_requests`) when a desired work is missing from the catalog or lacks an authorized PDF, allowing others to upvote or fulfill the request.

### Module C: Authorized PDF Publishing & Distribution
- **FR-C1:** Authenticated users can upload a PDF attached to an existing or newly proposed book record.
- **FR-C2:** Upload requires explicit **legal basis declaration** (`public_domain`, `creative_commons`, `author_owned`, `explicit_permission`), license identifier/notes, source URL or rights evidence, and an explicit attestation checkbox.
- **FR-C3:** Server-side ingestion verifies MIME type, `%PDF-` magic bytes, and maximum file size (`100 MB` / `104857600` bytes) before registering `book_files` in `pending_review` state inside **private** Supabase Storage.
- **FR-C4:** Unapproved files (`pending_review`, `rejected`, `revoked`, `taken_down`) are never accessible to general users—only to the uploader (for their own pending/rejected status metadata) and platform moderators/admins.
- **FR-C5:** Moderators inspect rights metadata and file contents via short-lived moderator signed URLs and transition status to `approved` or `rejected` with a recorded `moderation_records` entry and `audit_events` log.
- **FR-C6:** Approved PDFs remain in private storage and are delivered only to **authenticated** users via a controlled read/download endpoint (`/pdf-access`) that re-verifies `status = 'approved'` before issuing a short-lived expiring signed URL (default `120s`), for online access only (no offline caching in MVP).
- **FR-C7:** Any authenticated user can report a PDF for copyright infringement or policy violation; moderators/admins can set `status = 'revoked'` or `'taken_down'`. Once revoked/taken down, all new `/pdf-access` requests are immediately denied; any previously issued signed URLs cannot be invalidated early in standard Supabase Storage and remain usable only until their short (`120s`) expiration.

### Module D: Communities & Realtime Chat
- **FR-D1:** Users can create **Public** (discoverable, open join) or **Private** (invite-only or join-via-invitation) communities with name, slug, description, cover/icon, and topic tags/interests.
- **FR-D2:** Communities enforce four hierarchical roles: `owner`, `admin`, `moderator`, and `member`.
- **FR-D3:** Each community contains ordered channels (`text` and `announcement` types). Only `owner`/`admin`/`moderator` can post in `announcement` channels.
- **FR-D4:** Messages persist in PostgreSQL (`messages`) and broadcast in real time via Supabase Realtime (`postgres_changes` scoped by `channel_id` and `realtime` presence/typing indicators if enabled).
- **FR-D5:** Users can reply to messages (`reply_to_id`), add emoji reactions (`message_reactions`), and report/delete inappropriate messages. Community moderators/admins can mute or remove members and delete messages.
- **FR-D6:** Community `owner`/`admin` can generate single-use or expiring invitations (`community_invitations`) targeted to a user or invite token.

### Module E: People Discovery, Social Feed, Direct Messaging & Notifications
- **FR-E1:** People Discovery ranks suggested users by shared `user_interests` count (SQL query, excluding blocked users and already-followed users).
- **FR-E2:** Users can follow/unfollow other users (`follows`).
- **FR-E3:** Users can publish posts (`general`, `recommendation`, `review_share`, `quote`) optionally linked to one or more books (`post_book_links`), add nested or flat comments (`post_comments`), and react (`post_reactions`).
- **FR-E4:** The Home Feed displays posts from followed users and the current user in reverse chronological order (`created_at DESC`) with cursor pagination.
- **FR-E5:** Authenticated users can initiate 1:1 private conversations (`conversations`, `conversation_members`, `direct_messages`) subject to block rules and recipient `allow_dms_from` settings (default `'followers'`, meaning only users who follow the recipient can initiate a new conversation unless changed by the recipient).
- **FR-E6:** System generates `notifications` for key events (new follower, post comment, post reaction, mention, book request fulfillment, PDF moderation decision, community invitation, new DM) with read/unread state and optional mobile push dispatch via `push_tokens`.

---

## 5. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Security & Privacy** | Row Level Security (RLS) enabled on 100% of user-facing tables; `service_role` key never shipped to web client or mobile app; private-by-default PDF storage. |
| **Performance** | Keyset/cursor pagination on feeds, messages, and notifications; indexed PostgreSQL full-text search; Web SSR/RSC initial shell < 1.5s TTFB on broadband. |
| **Reliability** | Idempotent database migrations; structured error codes across `packages/api`; optimistic UI updates with rollback on Realtime/API failure. |
| **Accessibility** | WCAG AA contrast (verified against dark charcoal + warm ivory palette), semantic landmarks on web, VoiceOver/TalkBack labels on mobile. |
| **Observability** | Immutable `audit_events` for security/moderation/PDF actions; structured server logging for Route Handlers and Edge Functions. |

---

## 6. Success Metrics (MVP Readiness)

1. **Zero Unauthorized PDF Exposure:** 100% of unapproved/revoked PDFs return `403`/`404` to non-moderator users in automated security tests.
2. **Cross-Platform Parity:** All core flows (Auth, Discover, Library/Shelves, PDF Reader/Download, Communities Chat, Social Feed, DMs, Reporting) work end-to-end on Web, iOS, and Android against the same Supabase project.
3. **Realtime Latency:** Community and direct messages deliver to connected clients within < 500 ms under normal network conditions.
4. **RLS Coverage:** Automated pgTAP/Supabase test suite verifies read/write isolation for anonymous, member, moderator, and blocked-user contexts across all tables.
