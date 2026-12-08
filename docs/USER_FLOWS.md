# User Flows & Screen Specifications — BOOKVERSE

> This document maps core user journeys end-to-end across **Web (`apps/web`)** and **Mobile (`apps/mobile`)**, specifying entry points, validations, API/Supabase interactions, and edge cases.

---

## Flow 1: Registration, Login & Onboarding

### Actors & Entry Points
- **Web:** `/signup`, `/login`, `/auth/callback`, `/onboarding`
- **Mobile:** `(auth)/welcome`, `(auth)/signup`, `(auth)/login`, `(auth)/onboarding`

### Steps
1. User chooses **Email + Password**, **Google OAuth**, or **Apple OAuth** (or selects **Browse Public Library & Communities** as a logged-out guest to view public books, book details, reviews, and public communities read-only).
2. Supabase Auth creates `auth.users` row; PostgreSQL trigger `handle_new_user()` creates `profiles` (`onboarding_completed = false`), `user_settings` (`allow_dms_from = 'followers'`, `profile_visibility = 'public'`), and 4 system `shelves` (`Want to Read`, `Currently Reading`, `Completed`, `Favourites`).
3. Client exchanges PKCE auth code (`/auth/callback` on Web; `bookverse://auth/callback` deep link on Mobile).
4. Auth guard inspects `profiles.onboarding_completed`:
   - If `false` → redirect to Onboarding.
   - If `true` → redirect to `/feed` (Web) or `(tabs)/feed` (Mobile).
5. **Onboarding Steps:**
   - Choose unique `username` (live availability check + Zod regex `^[a-z0-9_]{3,30}$`), `display_name`, optional `bio` and avatar upload (`avatars` bucket).
   - Select **3–10 interests** from `interests` catalog (`user_interests`).
   - Submit updates `profiles.onboarding_completed = true` and routes to Home Feed.

---

## Flow 2: Discover → Book Details → Shelves & Reviews

### Entry Points
- **Web:** `/library`, `/books/[slug]`, `/shelves`
- **Mobile:** `(tabs)/library`, `books/[id]`

### Steps
1. User browses `/library` (publicly readable even when logged out) or searches by title, author, or ISBN (`books.search_vector`), optionally filtering by genre (`book_genres`) or `has_approved_pdf = true`.
2. User opens Book Detail (`/books/[slug]` or `books/[id]`):
   - Logged-out and authenticated users see cover, serif title, authors, genres, synopsis, aggregate rating, public reviews, and whether an approved PDF exists.
   - Attempting to read/download the PDF, shelve the book, or submit a review while logged out prompts sign-in.
3. **Shelf Action:**
   - User clicks/taps **Add to Shelf** → selects a system shelf (`Want to Read`, `Currently Reading`, `Completed`, `Favourites`) or creates a custom shelf (`is_public` toggle).
   - Inserts/moves `shelf_items` row; if `Currently Reading`, user can update `progress_percent` (`0–100`).
4. **Rating & Review Action:**
   - User submits 1–5 star rating + optional review title, body, and `contains_spoilers` flag (`reviews` upsert on `(book_id, user_id)`).
   - PostgreSQL trigger recalculates `books.average_rating` and `books.ratings_count`.

---

## Flow 3: Authorized PDF Upload, Moderation & Reading

### Actors
- **Uploader** (any authenticated, non-suspended user)
- **Moderator/Admin** (`profiles.role IN ('moderator', 'admin')`)
- **Reader** (authenticated user)

### Steps
1. **Initiate Upload (`/books/upload` or `books/upload`):**
   - Uploader attaches PDF to an existing book or creates a new book entry (title, authors, genres, description).
   - Uploader selects PDF file and completes **Rights Declaration**:
     - `legal_basis`: `public_domain` | `creative_commons` | `author_owned` | `explicit_permission`
     - `license_name` (e.g., `CC BY 4.0`, `Public Domain`)
     - `rights_source_url` (optional supporting link)
     - `rights_statement` (min 20 chars explanation)
     - Explicit legal attestation checkbox.
2. **Server Validation & Private Storage:**
   - Client calls Edge Function `POST /pdf-upload-init` → validates metadata and size (`<= 100 MB` / `104857600` bytes), returns `file_id` and signed upload URL to private `book-pdfs-private` bucket.
   - Client uploads binary PDF directly to signed URL (progress bar shown).
   - Client calls `POST /pdf-finalize` → Edge Function checks `%PDF-` magic bytes, MIME, size cap (`100 MB`), computes `sha256_hash`, verifies hash is not blocklisted from prior takedowns, and sets `status = 'pending_review'`.
   - Uploader sees file in "My Submissions" with `Pending Moderation` badge. Public users **cannot** see or access it until moderator approval.
3. **Moderator Review (`/admin/moderation`):**
   - Moderator opens pending queue, inspects rights declaration, requests temporary moderator signed URL via `/pdf-access`, and reviews content.
   - **Approve:** sets `status = 'approved'`, updates `books.has_approved_pdf = true`, creates `moderation_records` + `audit_events`, and notifies uploader (`notifications`).
   - **Reject:** sets `status = 'rejected'` with `rejection_reason`, notifies uploader.
4. **Authorized Online Reading / Download:**
   - Authenticated reader clicks **Read PDF** on `/books/[slug]` → navigates to `/books/[slug]/read/[fileId]` (Web) or `books/reader/[fileId]` (Mobile). (Logged-out visitors are redirected/prompted to sign in; offline PDF caching is out of scope for MVP.)
   - Client calls `/pdf-access?file_id=...` → Edge Function verifies authenticated JWT and `status = 'approved'`, generates `120s` expiring signed URL, and streams/renders PDF online.

---

## Flow 4: Reporting, Blocking & Copyright Takedown

1. Any authenticated user can click **Report** (`•••` menu) on a PDF, book, review, post, comment, message, community, or profile.
2. User picks `reason_category` (e.g., `copyright_infringement`, `harassment`, `spam`, `hate_speech`, `misattributed_license`) and optional details → inserts into `reports`.
3. **Immediate User-Side Relief (Blocking):**
   - If reporting a user, UI offers one-tap **Block User** → inserts into `user_blocks`.
   - Trigger removes mutual `follows`; RLS hides blocked user's posts, messages, and profile immediately.
4. **Moderator Takedown:**
   - Moderator opens `/admin/moderation`, reviews report, and executes `POST /moderate-item` with action `takedown` or `revoke`.
   - For a `book_file`, status flips to `taken_down`/`revoked`, `books.has_approved_pdf` updates, `moderation_records` & `audit_events` are logged, and all **subsequent** `/pdf-access` requests fail with `403`. (Previously issued `120s` signed URLs cannot be invalidated early in standard Supabase Storage and expire at the end of their short TTL.)

---

## Flow 5: Communities & Realtime Text Discussions

1. **Discover / Create Community (`/communities`):**
   - Logged-out and authenticated users can browse public communities and read public channels read-only. Creating, joining, or posting requires authentication.
   - Authenticated user creates a community (`name`, `slug`, `description`, `visibility`: `public` | `private`); creator becomes `owner` in `community_members` with default `#announcements` (`announcement`) and `#general` (`text`) channels.
2. **Joining & Invitations:**
   - Public community: authenticated one-click Join (`INSERT` into `community_members`).
   - Private (restricted) community: authentication + invitation required; `owner`/`admin` generates invite (`community_invitations`) → invitee opens link/notification and accepts via `accept_community_invitation` RPC.
3. **Realtime Chat (`/communities/[slug]` or `communities/channel/[channelId]`):**
   - Client loads latest 50 messages via keyset pagination (`created_at < oldest_loaded`) and opens Realtime subscription on `messages` & `message_reactions` filtered by `channel_id`.
   - User types message (optionally replying to `reply_to_id`) → optimistic bubble renders → `INSERT` into `messages` → Realtime confirms/syncs across all connected Web & Mobile clients.
   - In `announcement` channels, message composer is disabled for `member` role and enforced server-side by RLS.
   - Community `moderator`/`admin`/`owner` can soft-delete messages or mute/remove members.

---

## Flow 6: People Discovery, Social Feed & Notifications

1. **People Discovery (`/discover` or `(tabs)/discover`):**
   - Queries RPC/view ranking users by number of overlapping `user_interests` (excluding self, already-followed users, and blocked users).
   - Displays shared interest chips, bio, and one-tap **Follow** button (`follows`).
2. **Social Feed (`/feed` or `(tabs)/feed`):**
   - Chronological feed (`created_at DESC`) of `posts` authored by `following` + self, excluding blocked users.
   - User composes post (`general`, `recommendation`, `review_share`, or `quote`), optionally attaching one or more books (`post_book_links`).
   - Users react (`post_reactions`) or comment (`post_comments`).
3. **Notifications (`/notifications`):**
   - Trigger/Edge Function creates `notifications` on new follower, post comment, post reaction, community invite, PDF moderation decision, and new DM.
   - Real-time badge increments unread count; tapping marks `is_read = true` and deep-links to target entity.

---

## Flow 7: Private Direct Messaging (1:1)

1. Authenticated user opens another user's profile (`/u/[username]`) or `/messages` and clicks **Message**.
2. Client calls RPC `get_or_create_dm_conversation(target_user_id)`:
   - Server checks `user_blocks` and target's `user_settings.allow_dms_from` (**default `'followers'`**: caller must follow `target_user_id`; configurable by recipient to `'everyone'`, `'followers'`, `'mutuals'`, or `'nobody'`).
   - If disallowed → returns clear error (`DM_RESTRICTED_BY_PRIVACY` or `USER_BLOCKED`).
   - If allowed → returns existing or new `conversation_id`.
3. Client opens thread (`/messages/[conversationId]` or `messages/[conversationId]`), subscribes to Realtime `direct_messages` for `conversation_id`, sends/receives messages, and updates `conversation_members.last_read_at` on focus.
