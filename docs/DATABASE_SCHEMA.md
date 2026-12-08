# Database Schema Specification — BOOKVERSE

> **Database Engine:** PostgreSQL 15+ (Supabase Managed)  
> **Status:** Proposed Schema Specification (Do NOT run migrations until approved)  
> **Conventions:**
> - Primary Keys: `uuid` (`gen_random_uuid()`) unless composite junction key is explicitly noted
> - Timestamps: `timestamptz NOT NULL DEFAULT now()`
> - Soft vs Hard State: Security-critical moderation entities (`book_files`, `reports`, `moderation_records`, `audit_events`) preserve state history rather than hard-deleting audit trails
> - RLS: Enabled on **every** table in `public` schema; sensitive columns are protected via restricted views and column-level privileges

---

## 1. Entity Relationship Overview

```mermaid
erDiagram
    profiles ||--o{ user_interests : has
    interests ||--o{ user_interests : tagged
    profiles ||--o{ follows : follows
    profiles ||--o{ user_blocks : blocks
    profiles ||--|| user_settings : configures

    books ||--o{ book_authors : written_by
    authors ||--o{ book_authors : authored
    books ||--o{ book_genres : categorized
    genres ||--o{ book_genres : includes
    books ||--o{ book_files : attaches
    books ||--o{ reviews : receives
    profiles ||--o{ shelves : owns
    shelves ||--o{ shelf_items : contains
    books ||--o{ shelf_items : shelved_in
    profiles ||--o{ book_requests : submits

    communities ||--o{ community_members : has
    communities ||--o{ channels : contains
    channels ||--o{ messages : holds
    messages ||--o{ message_reactions : receives
    communities ||--o{ community_invitations : issues

    profiles ||--o{ posts : authors
    posts ||--o{ post_comments : receives
    posts ||--o{ post_reactions : receives
    posts ||--o{ post_book_links : references
    books ||--o{ post_book_links : linked_in

    conversations ||--o{ conversation_members : includes
    conversations ||--o{ direct_messages : contains

    profiles ||--o{ notifications : receives
    profiles ||--o{ push_tokens : registers
    profiles ||--o{ reports : files
    reports ||--o{ moderation_records : reviewed_via
```

---

## 2. Custom PostgreSQL Enums

```sql
CREATE TYPE public.platform_role AS ENUM ('user', 'moderator', 'admin');
CREATE TYPE public.profile_visibility AS ENUM ('public', 'followers_only', 'private');
CREATE TYPE public.dm_permission AS ENUM ('everyone', 'followers', 'mutuals', 'nobody');

CREATE TYPE public.legal_basis_type AS ENUM (
  'public_domain',
  'creative_commons',
  'author_owned',
  'explicit_permission'
);

CREATE TYPE public.book_file_status AS ENUM (
  'uploading',
  'pending_review',
  'approved',
  'rejected',
  'revoked',
  'taken_down'
);

CREATE TYPE public.malware_scan_status AS ENUM (
  'not_scanned',
  'scanning',
  'clean',
  'infected',
  'scan_failed'
);

CREATE TYPE public.book_request_status AS ENUM ('open', 'fulfilled', 'closed');
CREATE TYPE public.system_shelf_type AS ENUM ('want_to_read', 'currently_reading', 'completed', 'favourites', 'custom');

CREATE TYPE public.community_visibility AS ENUM ('public', 'private');
CREATE TYPE public.community_role AS ENUM ('owner', 'admin', 'moderator', 'member');
CREATE TYPE public.channel_type AS ENUM ('text', 'announcement');
CREATE TYPE public.invitation_status AS ENUM ('pending', 'accepted', 'declined', 'revoked', 'expired');

CREATE TYPE public.post_type AS ENUM ('general', 'recommendation', 'review_share', 'quote');
CREATE TYPE public.reaction_type AS ENUM ('like', 'insightful', 'bookmark', 'celebrate');

CREATE TYPE public.report_target_type AS ENUM (
  'book_file',
  'book',
  'review',
  'post',
  'post_comment',
  'message',
  'direct_message',
  'community',
  'user'
);
CREATE TYPE public.report_status AS ENUM ('open', 'under_review', 'resolved', 'dismissed');
CREATE TYPE public.moderation_action AS ENUM ('approve', 'reject', 'revoke', 'takedown', 'warn', 'suspend', 'dismiss', 'reinstate');
```

---

## 3. Domain 1: Identity, Interests & Relationships

### `profiles`
1:1 extension of `auth.users`. Direct `SELECT` on `public.profiles` is restricted to self (`auth.uid() = id`) and platform moderators/admins; public and cross-user reads use the restricted views defined in Section 10.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK, FK -> auth.users(id) ON DELETE CASCADE` | Matches Supabase Auth UID |
| `username` | `citext` | `UNIQUE, NOT NULL, CHECK (username ~ '^[a-z0-9_]{3,30}$')` | Case-insensitive unique handle |
| `display_name` | `text` | `NOT NULL, CHECK (char_length(display_name) BETWEEN 1 AND 80)` | Public display name |
| `bio` | `text` | `NOT NULL DEFAULT '' CHECK (char_length(bio) <= 500)` | Short intellectual bio |
| `avatar_url` | `text` | `NULL` | Path/URL in `avatars` bucket |
| `role` | `platform_role` | `NOT NULL DEFAULT 'user'` | Platform privilege (immutable to self/moderator; admin-only via RPC) |
| `onboarding_completed` | `boolean` | `NOT NULL DEFAULT false` | Gates initial onboarding flow |
| `is_suspended` | `boolean` | `NOT NULL DEFAULT false` | Platform-level suspension flag |
| `followers_count` | `integer` | `NOT NULL DEFAULT 0 CHECK (followers_count >= 0)` | Trigger-maintained from `follows` |
| `following_count` | `integer` | `NOT NULL DEFAULT 0 CHECK (following_count >= 0)` | Trigger-maintained from `follows` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### `interests` & `user_interests`
- `interests`: `id (uuid PK)`, `slug (text UNIQUE NOT NULL)`, `name (text UNIQUE NOT NULL)`, `category (text NOT NULL)`, `created_at (timestamptz)`.
- `user_interests`: `user_id (uuid FK -> profiles(id) ON DELETE CASCADE)`, `interest_id (uuid FK -> interests(id) ON DELETE CASCADE)`, `created_at (timestamptz)`, `PK (user_id, interest_id)`.
- **Index:** `idx_user_interests_interest_user ON public.user_interests(interest_id, user_id)`.

### `follows`
Asymmetric follow graph (no friend requests).
- `follower_id (uuid FK -> profiles(id) ON DELETE CASCADE)`
- `following_id (uuid FK -> profiles(id) ON DELETE CASCADE)`
- `created_at (timestamptz NOT NULL DEFAULT now())`
- `PK (follower_id, following_id)`, `CHECK (follower_id <> following_id)`
- **Indexes:** `(follower_id, created_at DESC)` and `(following_id, created_at DESC)`.

### `user_blocks`
- `blocker_id (uuid FK -> profiles(id) ON DELETE CASCADE)`
- `blocked_id (uuid FK -> profiles(id) ON DELETE CASCADE)`
- `reason (text NULL)`
- `created_at (timestamptz NOT NULL DEFAULT now())`
- `PK (blocker_id, blocked_id)`, `CHECK (blocker_id <> blocked_id)`
- **Index:** `idx_user_blocks_reverse ON public.user_blocks(blocked_id, blocker_id)` so bidirectional block checks use indexes in both directions.
- **Trigger:** `AFTER INSERT ON public.user_blocks` deletes any existing `public.follows` rows between `blocker_id` and `blocked_id` in both directions (triggering counter decrements on `profiles`).

### `user_settings`
- `user_id (uuid PK FK -> profiles(id) ON DELETE CASCADE)`
- `profile_visibility (profile_visibility NOT NULL DEFAULT 'public')`
- `allow_dms_from (dm_permission NOT NULL DEFAULT 'followers')`
- `show_reading_activity (boolean NOT NULL DEFAULT true)`
- `notify_followers (boolean NOT NULL DEFAULT true)`
- `notify_comments (boolean NOT NULL DEFAULT true)`
- `notify_reactions (boolean NOT NULL DEFAULT true)`
- `notify_messages (boolean NOT NULL DEFAULT true)`
- `notify_communities (boolean NOT NULL DEFAULT true)`
- `push_enabled (boolean NOT NULL DEFAULT true)`
- `updated_at (timestamptz NOT NULL DEFAULT now())`

---

## 4. Domain 2: Books, Catalog, Shelves, Reviews & PDFs

### `authors`, `genres`, `books`, `book_authors`, `book_genres`
- **`authors`:** `id (uuid PK)`, `name (text NOT NULL)`, `slug (citext UNIQUE NOT NULL)`, `bio (text NOT NULL DEFAULT '')`, `created_by (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`, `created_at`.
  - **Index:** `pg_trgm` GIN index on `name` for author search.
- **`genres`:** `id (uuid PK)`, `name (text UNIQUE NOT NULL)`, `slug (citext UNIQUE NOT NULL)`, `description (text NOT NULL DEFAULT '')`.
- **`books`:**
  - `id (uuid PK)`, `slug (citext UNIQUE NOT NULL)`, `title (text NOT NULL)`, `subtitle (text NULL)`, `description (text NOT NULL DEFAULT '')`
  - `isbn_10 (text NULL)`, `isbn_13 (text NULL)`, `publication_year (integer NULL)`, `language_code (text NOT NULL DEFAULT 'en')`
  - `cover_url (text NULL)`, `page_count (integer NULL CHECK (page_count IS NULL OR page_count > 0))`
  - `average_rating (numeric(3,2) NOT NULL DEFAULT 0.00 CHECK (average_rating >= 0 AND average_rating <= 5))`, `ratings_count (integer NOT NULL DEFAULT 0 CHECK (ratings_count >= 0))`
  - `has_approved_pdf (boolean NOT NULL DEFAULT false)` *(trigger-maintained from `book_files`)*
  - `created_by (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`
  - `search_vector (tsvector GENERATED ALWAYS AS (...) STORED)` — **GIN index** on `search_vector` + `pg_trgm` index on `title`.
  - **Indexes:** Partial unique indexes `idx_books_isbn_10 ON public.books(isbn_10) WHERE isbn_10 IS NOT NULL`, `idx_books_isbn_13 ON public.books(isbn_13) WHERE isbn_13 IS NOT NULL`, and `idx_books_has_approved_pdf ON public.books(has_approved_pdf, created_at DESC)`.
  - `created_at`, `updated_at`.
- **`book_authors`:** `book_id (uuid FK -> books(id) ON DELETE CASCADE)`, `author_id (uuid FK -> authors(id) ON DELETE CASCADE)`, `author_order (smallint NOT NULL DEFAULT 0)`, `PK (book_id, author_id)`, **Index:** `(author_id, book_id)`.
- **`book_genres`:** `book_id (uuid FK -> books(id) ON DELETE CASCADE)`, `genre_id (uuid FK -> genres(id) ON DELETE CASCADE)`, `PK (book_id, genre_id)`, **Index:** `(genre_id, book_id)`.

### `book_files` (Authorized PDF Registry)
Direct `SELECT` on `public.book_files` is restricted to `uploader_id = auth.uid()` and platform moderators/admins (with base-table `SELECT` revoked from `anon`). Public and reader metadata queries use the restricted `public.approved_book_files` view (Section 10), which hides `storage_bucket`, `storage_path`, `sha256_hash`, `uploader_id`, `reviewed_by`, `reviewed_at`, `rejection_reason`, `rights_statement`, and internal scan metadata.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK` | File ID |
| `book_id` | `uuid` | `NOT NULL, FK -> books(id) ON DELETE CASCADE` | Linked catalog book |
| `uploader_id` | `uuid` | `NULL, FK -> profiles(id) ON DELETE SET NULL` | Accountable uploader (nullable only on account deletion to preserve legal/audit trail) |
| `storage_bucket` | `text` | `NOT NULL DEFAULT 'book-pdfs-private'` | Always private bucket (never exposed in public view) |
| `storage_path` | `text` | `UNIQUE NOT NULL` | e.g., `quarantine/{uploader_id}/{id}.pdf` or `approved/{book_id}/{id}.pdf` (never exposed in public view) |
| `original_filename` | `text` | `NOT NULL` | Sanitized original filename |
| `mime_type` | `text` | `NOT NULL CHECK (mime_type = 'application/pdf')` | Server-verified |
| `size_bytes` | `bigint` | `NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 104857600)` | Server-verified (max 100 MB) |
| `sha256_hash` | `text` | `NULL` | Computed on finalize for duplicate & takedown/malware hash blocking |
| `malware_scan_status` | `malware_scan_status` | `NOT NULL DEFAULT 'not_scanned'` | Must be `'clean'` before moderator approval or `/pdf-access` |
| `malware_scanned_at` | `timestamptz` | `NULL` | Timestamp of latest malware scan completion |
| `malware_scan_summary` | `text` | `NULL` | Scanner engine/verdict details (never exposed publicly) |
| `page_count` | `integer` | `NULL CHECK (page_count IS NULL OR page_count > 0)` | Optional server-extracted page count |
| `legal_basis` | `legal_basis_type` | `NOT NULL` | Mandatory legal basis declaration |
| `license_name` | `text` | `NOT NULL` | e.g., `Public Domain (US)`, `CC BY-SA 4.0`, `Author Grant` |
| `rights_source_url` | `text` | `NULL` | Supporting URL or reference |
| `rights_statement` | `text` | `NOT NULL CHECK (char_length(rights_statement) >= 20)` | Uploader explanation |
| `attestation_accepted_at` | `timestamptz` | `NOT NULL` | Explicit timestamp of legal attestation |
| `status` | `book_file_status` | `NOT NULL DEFAULT 'uploading'` | Enforced by status transition matrix (Section 12) |
| `reviewed_by` | `uuid` | `NULL, FK -> profiles(id) ON DELETE SET NULL` | Moderator/Admin |
| `reviewed_at` | `timestamptz` | `NULL` | Moderation timestamp |
| `rejection_reason` | `text` | `NULL` | Required when `rejected`, `revoked`, or `taken_down` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

- **Indexes:** `(book_id, status)`, `(status, malware_scan_status, created_at ASC)`, `(uploader_id, created_at DESC)`, `(sha256_hash) WHERE sha256_hash IS NOT NULL`.

### `shelves` & `shelf_items`
- **`shelves`:**
  - `id (uuid PK)`, `user_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`
  - `name (text NOT NULL)`, `slug (text NOT NULL)`, `shelf_type (system_shelf_type NOT NULL DEFAULT 'custom')`
  - `is_system (boolean NOT NULL DEFAULT false)`, `is_public (boolean NOT NULL DEFAULT true)`
  - `created_at`, `updated_at`, `UNIQUE (user_id, slug)`, `UNIQUE (id, user_id)` *(composite ownership target)*.
  - **Index:** `idx_shelves_user_system ON public.shelves(user_id, is_system)`.
- **`shelf_items`:**
  - `shelf_id (uuid NOT NULL)`, `book_id (uuid NOT NULL FK -> books(id) ON DELETE CASCADE)`
  - `user_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)` *(composite `FK (shelf_id, user_id) -> shelves(id, user_id) ON DELETE CASCADE` enforces shelf ownership)*
  - `progress_percent (smallint NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100))`, `added_at (timestamptz NOT NULL DEFAULT now())`
  - `PK (shelf_id, book_id)`, **Index:** `idx_shelf_items_user_book ON public.shelf_items(user_id, book_id)`.

### `reviews`
- `id (uuid PK)`, `book_id (uuid NOT NULL FK -> books(id) ON DELETE CASCADE)`, `user_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`
- `rating (smallint NOT NULL CHECK (rating BETWEEN 1 AND 5))`
- `title (text NULL)`, `body (text NOT NULL DEFAULT '')`, `contains_spoilers (boolean NOT NULL DEFAULT false)`
- `created_at`, `updated_at`, `UNIQUE (book_id, user_id)`
- **Indexes:** `idx_reviews_book_created ON public.reviews(book_id, created_at DESC)`, `idx_reviews_user_created ON public.reviews(user_id, created_at DESC)`.
- **Visibility Rule:** Individual review rows respect `public.can_view_profile(user_id)` and `public.can_view_reading_activity(user_id)` (checking `user_settings.show_reading_activity`), while `books.average_rating` and `books.ratings_count` maintain aggregate counts across all submitted reviews.

### `book_requests` & `book_request_votes`
- **`book_requests`:** `id (uuid PK)`, `requester_id (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`, `title (text NOT NULL)`, `author_name (text NOT NULL)`, `isbn (text NULL)`, `notes (text NOT NULL DEFAULT '')`, `status (book_request_status NOT NULL DEFAULT 'open')`, `fulfilled_book_id (uuid NULL FK -> books(id) ON DELETE SET NULL)`, `votes_count (integer NOT NULL DEFAULT 0 CHECK (votes_count >= 0))`, `created_at`, `updated_at`.
  - **Index:** `idx_book_requests_status_votes ON public.book_requests(status, votes_count DESC, created_at DESC)`.
  - **Privacy Rule:** Direct `SELECT` on `public.book_requests` is restricted to `requester_id = auth.uid()` and platform moderators/admins; public/cross-user reads use the restricted `public.public_book_requests` view (Section 10), which omits `requester_id` and `notes`.
- **`book_request_votes`:** `request_id (uuid FK -> book_requests(id) ON DELETE CASCADE)`, `user_id (uuid FK -> profiles(id) ON DELETE CASCADE)`, `created_at`, `PK (request_id, user_id)`.
  - **Privacy Rule:** `SELECT` restricted to `user_id = auth.uid() OR public.is_platform_moderator()` so anonymous and other users cannot enumerate voter identities.
- **Creation & Initial Vote Consistency:** Created via `public.create_book_request(...)` which atomically creates the `book_requests` row (`votes_count = 0`) and inserts `(request_id, requester_id)` into `book_request_votes`, causing the `book_request_votes` trigger to set `votes_count = 1`. This prevents duplicate self-voting.

---

## 5. Domain 3: Communities & Realtime Channels

- **`communities`:** `id (uuid PK)`, `slug (citext UNIQUE NOT NULL)`, `name (text NOT NULL)`, `description (text NOT NULL DEFAULT '')`, `visibility (community_visibility NOT NULL DEFAULT 'public')`, `icon_url (text NULL)`, `banner_url (text NULL)`, `owner_id (uuid NOT NULL FK -> profiles(id) ON DELETE RESTRICT)`, `members_count (integer NOT NULL DEFAULT 0 CHECK (members_count >= 0))`, `created_at`, `updated_at`.
  - **Media Storage Rule:** For `visibility = 'public'`, `icon_url`/`banner_url` reference `community-media-public`; for `visibility = 'private'`, media assets live strictly in private `community-media-private` (stored as internal object paths and served only via authorized `/community-media-access` signed URLs).
  - **Index:** `idx_communities_visibility_members ON public.communities(visibility, members_count DESC)`.
  - **Creation & Ownership Invariant:** Communities are created **only** via `public.create_community(...)`, which atomically inserts the community, inserts the creator into `community_members` with `role = 'owner'` (trigger sets `members_count = 1`), and creates default `#announcements` and `#general` channels.
- **`community_members`:** `community_id (uuid FK -> communities(id) ON DELETE CASCADE)`, `user_id (uuid FK -> profiles(id) ON DELETE CASCADE)`, `role (community_role NOT NULL DEFAULT 'member')`, `is_muted (boolean NOT NULL DEFAULT false)`, `muted_until (timestamptz NULL)`, `joined_at (timestamptz NOT NULL DEFAULT now())`, `PK (community_id, user_id)`.
  - **Single-Owner Partial Unique Index:** `CREATE UNIQUE INDEX idx_community_single_owner ON public.community_members(community_id) WHERE role = 'owner';`
  - **Index:** `idx_community_members_user ON public.community_members(user_id, community_id)`.
  - **Ownership Consistency Triggers:** Direct `DELETE` or `UPDATE` removing/demoting the `'owner'` row is blocked by a `BEFORE UPDATE OR DELETE` trigger unless executed inside `public.transfer_community_ownership(p_community_id, p_new_owner_id)`.
- **`channels`:** `id (uuid PK)`, `community_id (uuid NOT NULL FK -> communities(id) ON DELETE CASCADE)`, `slug (text NOT NULL)`, `name (text NOT NULL)`, `description (text NOT NULL DEFAULT '')`, `type (channel_type NOT NULL DEFAULT 'text')`, `position (integer NOT NULL DEFAULT 0)`, `is_archived (boolean NOT NULL DEFAULT false)`, `created_at`, `UNIQUE (community_id, slug)`, `UNIQUE (id, community_id)`.
  - **Index:** `idx_channels_community_pos ON public.channels(community_id, position ASC)`.
- **`messages`:** `id (uuid PK)`, `channel_id (uuid NOT NULL)`, `community_id (uuid NOT NULL)`, `sender_id (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`, `reply_to_id (uuid NULL FK -> messages(id) ON DELETE SET NULL)`, `content (text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 4000))`, `is_edited (boolean NOT NULL DEFAULT false)`, `deleted_at (timestamptz NULL)`, `created_at`, `updated_at`, `FOREIGN KEY (channel_id, community_id) REFERENCES public.channels(id, community_id) ON DELETE CASCADE`.
  - **Trigger:** `BEFORE INSERT` validates that if `reply_to_id IS NOT NULL`, the parent message belongs to the same `channel_id`.
  - **Index:** `idx_messages_channel_created ON public.messages(channel_id, created_at DESC) WHERE deleted_at IS NULL`.
- **`message_reactions`:** `message_id (uuid FK -> messages(id) ON DELETE CASCADE)`, `user_id (uuid FK -> profiles(id) ON DELETE CASCADE)`, `emoji (text NOT NULL)`, `created_at`, `PK (message_id, user_id, emoji)`.
- **`community_invitations`:** `id (uuid PK)`, `community_id (uuid NOT NULL FK -> communities(id) ON DELETE CASCADE)`, `inviter_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`, `invitee_id (uuid NULL FK -> profiles(id) ON DELETE CASCADE)`, `invite_code (text UNIQUE NOT NULL)`, `max_uses (integer NULL CHECK (max_uses IS NULL OR max_uses > 0))`, `uses_count (integer NOT NULL DEFAULT 0 CHECK (uses_count >= 0))`, `status (invitation_status NOT NULL DEFAULT 'pending')`, `expires_at (timestamptz NOT NULL)`, `created_at`.
  - **Indexes:** `(community_id, status)`, `(invitee_id, status) WHERE invitee_id IS NOT NULL`.

---

## 6. Domain 4: Social Feed & Notifications

- **`posts`:** `id (uuid PK)`, `author_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`, `post_type (post_type NOT NULL DEFAULT 'general')`, `content (text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 3000))`, `quote_text (text NULL)`, `quote_attribution (text NULL)`, `comments_count (integer NOT NULL DEFAULT 0 CHECK (comments_count >= 0))`, `reactions_count (integer NOT NULL DEFAULT 0 CHECK (reactions_count >= 0))`, `deleted_at (timestamptz NULL)`, `created_at`, `updated_at`.
  - **Indexes:** `idx_posts_author_created ON public.posts(author_id, created_at DESC) WHERE deleted_at IS NULL`, `idx_posts_created ON public.posts(created_at DESC) WHERE deleted_at IS NULL`.
- **`post_book_links`:** `post_id (uuid FK -> posts(id) ON DELETE CASCADE)`, `book_id (uuid FK -> books(id) ON DELETE CASCADE)`, `PK (post_id, book_id)`, **Index:** `(book_id, post_id)`.
- **`post_comments`:** `id (uuid PK)`, `post_id (uuid NOT NULL FK -> posts(id) ON DELETE CASCADE)`, `author_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`, `parent_comment_id (uuid NULL)`, `content (text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 1500))`, `deleted_at (timestamptz NULL)`, `created_at`, `updated_at`, `UNIQUE (id, post_id)`, `FOREIGN KEY (parent_comment_id, post_id) REFERENCES public.post_comments(id, post_id) ON DELETE CASCADE`.
  - **Index:** `idx_post_comments_post_created ON public.post_comments(post_id, created_at ASC) WHERE deleted_at IS NULL`.
- **`post_reactions`:** `post_id (uuid FK -> posts(id) ON DELETE CASCADE)`, `user_id (uuid FK -> profiles(id) ON DELETE CASCADE)`, `reaction (reaction_type NOT NULL DEFAULT 'like')`, `created_at`, `PK (post_id, user_id, reaction)`.
- **`notifications`:** `id (uuid PK)`, `user_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`, `actor_id (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`, `type (text NOT NULL)`, `entity_type (text NOT NULL)`, `entity_id (uuid NOT NULL)`, `title (text NOT NULL)`, `body (text NOT NULL DEFAULT '')`, `is_read (boolean NOT NULL DEFAULT false)`, `read_at (timestamptz NULL)`, `created_at`.
  - **Indexes:** `idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC)`, `idx_notifications_user_created ON public.notifications(user_id, created_at DESC)`.

---

## 7. Domain 5: Private Direct Messaging (Strictly 1:1)

- **`conversations`:**
  - `id (uuid PK)`
  - `participant_low_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`
  - `participant_high_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`
  - `dm_pair_key (text GENERATED ALWAYS AS (participant_low_id::text || ':' || participant_high_id::text) STORED UNIQUE)`
  - `last_message_at (timestamptz NULL)`, `created_at (timestamptz NOT NULL DEFAULT now())`
  - **Constraints:** `CHECK (participant_low_id < participant_high_id)`, `UNIQUE (participant_low_id, participant_high_id)`.
  - **Index:** `idx_conversations_last_msg ON public.conversations(last_message_at DESC NULLS LAST)`.
- **`conversation_members`:**
  - `conversation_id (uuid FK -> conversations(id) ON DELETE CASCADE)`, `user_id (uuid FK -> profiles(id) ON DELETE CASCADE)`, `last_read_at (timestamptz NULL)`, `joined_at (timestamptz NOT NULL DEFAULT now())`, `PK (conversation_id, user_id)`.
  - **Index:** `idx_conversation_members_user ON public.conversation_members(user_id, conversation_id)`.
  - **2-Participant Integrity Enforcement:** Direct `INSERT`/`DELETE` on `conversation_members` is revoked from `anon`/`authenticated`. Rows are created solely inside `get_or_create_dm_conversation()`, and a `BEFORE INSERT` trigger verifies `NEW.user_id IN (c.participant_low_id, c.participant_high_id)` and total member count `<= 2`.
- **`direct_messages`:**
  - `id (uuid PK)`, `conversation_id (uuid NOT NULL FK -> conversations(id) ON DELETE CASCADE)`, `sender_id (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`, `content (text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 4000))`, `deleted_at (timestamptz NULL)`, `created_at`, `updated_at`.
  - **Index:** `idx_dm_conversation_created ON public.direct_messages(conversation_id, created_at DESC) WHERE deleted_at IS NULL`.

---

## 8. Domain 6: System, Moderation, Audit & Push

- **`reports`:** `id (uuid PK)`, `reporter_id (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`, `target_type (report_target_type NOT NULL)`, `target_id (uuid NOT NULL)`, `reason_category (text NOT NULL)`, `details (text NOT NULL DEFAULT '')`, `status (report_status NOT NULL DEFAULT 'open')`, `assigned_to (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`, `created_at`, `updated_at`.
  - **Creation Rule:** Submitted solely via `public.create_report(...)` RPC after server-side validation that the target exists and is visible to the reporter.
  - **Deduplication Index:** `CREATE UNIQUE INDEX idx_reports_open_dedup ON public.reports(reporter_id, target_type, target_id) WHERE status IN ('open', 'under_review') AND reporter_id IS NOT NULL;`
  - **Indexes:** `(status, created_at ASC)`, `(target_type, target_id)`.
- **`moderation_records`:** `id (uuid PK)`, `report_id (uuid NULL FK -> reports(id) ON DELETE SET NULL)`, `book_file_id (uuid NULL FK -> book_files(id) ON DELETE SET NULL)`, `moderator_id (uuid NULL FK -> profiles(id) ON DELETE SET NULL)`, `target_type (report_target_type NOT NULL)`, `target_id (uuid NOT NULL)`, `action (moderation_action NOT NULL)`, `notes (text NOT NULL)`, `created_at`.
  - **Index:** `(target_type, target_id, created_at DESC)`.
- **`audit_events`:** `id (uuid PK)`, `actor_id (uuid NULL)` *(immutable historical actor UUID snapshot; intentionally **not** an `ON DELETE SET NULL` cascading FK so account deletions never mutate historical audit records)*, `action (text NOT NULL)`, `resource_type (text NOT NULL)`, `resource_id (uuid NULL)`, `metadata (jsonb NOT NULL DEFAULT '{}'::jsonb)`, `ip_hash (text NULL)`, `created_at`.
  - **Immutability Rule:** Strictly append-only. `UPDATE`, `DELETE`, and `TRUNCATE` privileges are revoked from `PUBLIC`, `anon`, `authenticated`, and `service_role`, AND a `BEFORE UPDATE OR DELETE` trigger (`public.prevent_audit_mutation()`) raises an exception on any mutation attempt—including `service_role` paths. Legitimate inserts occur solely via `public.log_audit_event(...)` (`SECURITY DEFINER`) or `service_role` `INSERT`.
  - **Index:** `(resource_type, resource_id, created_at DESC)`.
- **`push_tokens`:** `id (uuid PK)`, `user_id (uuid NOT NULL FK -> profiles(id) ON DELETE CASCADE)`, `expo_push_token (text UNIQUE NOT NULL)`, `platform (text NOT NULL CHECK (platform IN ('ios', 'android')))`, `device_name (text NULL)`, `last_seen_at (timestamptz NOT NULL DEFAULT now())`, `created_at`.
  - **Index:** `idx_push_tokens_user ON public.push_tokens(user_id)`.

---

## 9. Denormalized Counter Triggers & Concurrency Safety

Every denormalized counter is maintained solely by `SECURITY DEFINER` triggers (`SET search_path = ''`) and protected against direct client/moderator `UPDATE`.

### 9.1 Concurrency & Locking Strategy
- **Aggregate Recomputation Triggers (`books.average_rating`, `books.ratings_count`, `books.has_approved_pdf`, `posts.comments_count`):** Under PostgreSQL `READ COMMITTED`, concurrent transactions computing `AVG`/`COUNT` without locking the parent row can suffer lost updates from stale snapshots. Each recomputation trigger **MUST first lock the parent row** (`SELECT 1 FROM public.books WHERE id = target_book_id FOR UPDATE;` or `SELECT 1 FROM public.posts WHERE id = target_post_id FOR UPDATE;`) before aggregating child rows. Concurrent transactions serialize on the parent lock and observe committed child changes in their subsequent statement snapshot.
- **Multi-Row Delta Deadlock Prevention (`follows`):** Because `follows` updates two `public.profiles` rows (`follower_id` and `following_id`), concurrent mutual follows (`A -> B` and `B -> A`) could deadlock if locked in opposite orders. The `follows` trigger **MUST acquire row locks in deterministic ascending UUID order** (`SELECT id FROM public.profiles WHERE id IN (target_a, target_b) ORDER BY id FOR UPDATE`) before applying `+1` / `-1` deltas.
- **Single-Row Atomic Deltas (`book_requests.votes_count`, `communities.members_count`, `posts.reactions_count`, `conversations.last_message_at`):** Execute single-statement atomic updates (`SET col = GREATEST(0, col + delta)` / `GREATEST(...)`), which acquire a PostgreSQL row lock on the single parent row and serialize cleanly under concurrent transactions.

| Target Counter Column | Source Table & Trigger Events | Exact Transaction & Locking Behavior |
|---|---|---|
| `profiles.followers_count`, `profiles.following_count` | `public.follows` (`AFTER INSERT OR DELETE`) | Locks both `profiles` rows in ascending `id` order (`FOR UPDATE`), then applies `+1` / `-1` (`GREATEST(0, ...)`). Block cleanup deletions fire this trigger automatically. |
| `books.average_rating`, `books.ratings_count` | `public.reviews` (`AFTER INSERT OR UPDATE OF rating OR DELETE`) | Locks parent `public.books` row (`FOR UPDATE`), then recomputes `COALESCE(AVG(rating), 0)::numeric(3,2)` and `COUNT(*)` for `book_id`. |
| `books.has_approved_pdf` | `public.book_files` (`AFTER INSERT OR UPDATE OF status OR DELETE`) | Locks parent `public.books` row (`FOR UPDATE`), then recomputes `EXISTS (SELECT 1 FROM public.book_files WHERE book_id = ... AND status = 'approved')`. |
| `book_requests.votes_count` | `public.book_request_votes` (`AFTER INSERT OR DELETE`) | Atomic single-row `+1` / `-1` (`GREATEST(0, ...)`). `create_book_request()` inserts the request (`votes_count = 0`) and requester's initial vote in one transaction so initial count is `1`. |
| `communities.members_count` | `public.community_members` (`AFTER INSERT OR DELETE`) | Atomic single-row `+1` / `-1` (`GREATEST(0, ...)`). |
| `posts.comments_count` | `public.post_comments` (`AFTER INSERT OR UPDATE OF deleted_at OR DELETE`) | Locks parent `public.posts` row (`FOR UPDATE`), then recomputes `COUNT(*) WHERE post_id = ... AND deleted_at IS NULL`. |
| `posts.reactions_count` | `public.post_reactions` (`AFTER INSERT OR DELETE`) | Atomic single-row `+1` / `-1` (`GREATEST(0, ...)`). |
| `conversations.last_message_at` | `public.direct_messages` (`AFTER INSERT`) | Atomic single-row update `GREATEST(COALESCE(last_message_at, NEW.created_at), NEW.created_at)`. |

---

## 10. Restricted Public Views & View Security Model

### 10.1 Security Model Evaluation (`security_invoker = false` + `security_barrier = true` vs. `security_invoker = true`)
PostgreSQL RLS operates at the **row level**, not the column level, and column-level `GRANT SELECT (...)` applies per database role (`anon`/`authenticated`) rather than per row:
- **Why `security_invoker = true` is NOT used on these views:** If `security_invoker = true` were set while base tables `public.profiles` and `public.book_files` restrict `SELECT` to self/uploader/moderator, `anon` and cross-user `authenticated` callers would receive **0 rows**. Conversely, opening base-table RLS on `profiles` or `book_files` for `security_invoker = true` would require granting `SELECT` on sensitive columns (`role`, `storage_path`) to `authenticated` for self-reads—which would simultaneously allow `authenticated` to read those columns on *other* visible rows.
- **Exact Implementation Approach:**
  1. **Base-Table Lockout:** `REVOKE ALL ON public.profiles, public.book_files, public.book_requests FROM PUBLIC, anon;` and restrict `authenticated` `SELECT` RLS on those base tables strictly to own rows or platform moderators/admins (`auth.uid() = id`, `uploader_id = auth.uid()`, `requester_id = auth.uid()`, or `public.is_platform_moderator()`).
  2. **Intentionally Elevated View-Owner Execution + Security Barrier:** Create the restricted views with default `security_invoker = false` (owned by the privileged migration owner) **and** `WITH (security_barrier = true)` so PostgreSQL evaluates the view's security `WHERE` predicates before any caller-supplied filter/expression (preventing leaky-function pushdown attacks).
  3. **Explicit View Grants:** `REVOKE ALL` on all views from `PUBLIC`, then `GRANT SELECT ON public.profile_identities, public.profile_details, public.approved_book_files, public.public_book_requests TO anon, authenticated;`.

### 10.2 Restricted View Definitions
1. **`public.profile_identities`** *(for avatars/names on reviews, posts, and community messages)*:
   - Exposes **only**: `id, username, display_name, avatar_url`.
   - Filters: `WHERE is_suspended = false AND NOT public.is_blocked_between(auth.uid(), id)`.
   - Never exposes `role`, `is_suspended`, `onboarding_completed`, `bio`, `followers_count`, or `following_count`.
2. **`public.profile_details`** *(for profile pages & user discovery)*:
   - Exposes **only**: `id, username, display_name, bio, avatar_url, followers_count, following_count, created_at`.
   - Filters: `WHERE public.can_view_profile(id)`.
   - Never exposes `role`, `is_suspended`, or `onboarding_completed`.
3. **`public.approved_book_files`** *(for catalog & book detail PDF listings)*:
   - Exposes **only**: `id, book_id, original_filename, mime_type, size_bytes, page_count, legal_basis, license_name, rights_source_url, created_at`.
   - Filters: `WHERE status = 'approved' AND malware_scan_status = 'clean'`.
   - Strictly omits `storage_bucket`, `storage_path`, `sha256_hash`, `malware_scan_*`, `uploader_id`, `reviewed_by`, `reviewed_at`, `rejection_reason`, and `rights_statement`.
4. **`public.public_book_requests`** *(for public book request browsing without leaking requester identity or private notes)*:
   - Exposes **only**: `id, title, author_name, isbn, status, fulfilled_book_id, votes_count, created_at, updated_at`.
   - Strictly omits `requester_id` and `notes`.

---

## 11. Hardened `SECURITY DEFINER` Functions & Execution Privileges

All `SECURITY DEFINER` functions enforce:
- `SET search_path = ''` (empty search path)
- Full object qualification (`public.*`, `auth.uid()`, `pg_catalog.*`)
- `REVOKE ALL ON FUNCTION ... FROM PUBLIC, anon, authenticated;` followed by explicit minimal `GRANT EXECUTE`:

| Function | Signature / Purpose | Callable By |
|---|---|---|
| `public.is_platform_moderator()` | Returns `false` if `auth.uid() IS NULL`; else `true` for non-suspended `moderator`/`admin` | `anon`, `authenticated`, `service_role` *(RLS helper)* |
| `public.is_blocked_between(uuid, uuid)` | Returns `false` if either arg is `NULL`; else `true` if block exists either direction | `anon`, `authenticated`, `service_role` *(RLS helper)* |
| `public.can_view_profile(uuid)` | Evaluates self/mod, suspension, blocks, and `profile_visibility` | `anon`, `authenticated`, `service_role` *(RLS helper)* |
| `public.can_view_reading_activity(uuid)` | Evaluates `auth.uid() = target_id OR public.is_platform_moderator() OR (public.can_view_profile(target_id) AND us.show_reading_activity)` | `anon`, `authenticated`, `service_role` *(RLS helper)* |
| `public.is_community_member(uuid)` | Returns `false` if `auth.uid() IS NULL`; checks `public.community_members` | `anon`, `authenticated`, `service_role` *(RLS helper)* |
| `public.has_community_role(uuid, public.community_role[])` | Returns `false` if `auth.uid() IS NULL`; checks community RBAC roles | `anon`, `authenticated`, `service_role` *(RLS helper)* |
| `public.create_community(...)` | Atomically creates community, `owner` membership, and default channels | `authenticated`, `service_role` |
| `public.transfer_community_ownership(uuid, uuid)` | Atomically swaps `owner` role & `communities.owner_id` + logs `audit_events` | `authenticated`, `service_role` |
| `public.update_community_member_role(uuid, uuid, public.community_role)` | Enforces role hierarchy (`owner` manages `admin`/`moderator`/`member`; `admin` manages `moderator`/`member`) | `authenticated`, `service_role` |
| `public.accept_community_invitation(text)` | Validates invite status, expiry, `max_uses`, `invitee_id` before joining | `authenticated`, `service_role` |
| `public.create_book_request(...)` | Inserts request (`votes_count = 0`) + requester's initial `book_request_votes` row | `authenticated`, `service_role` |
| `public.get_or_create_dm_conversation(uuid)` | Validates auth, blocks, and `allow_dms_from` (default `'followers'`), creates canonical 2-participant conversation + 2 member rows | `authenticated`, `service_role` |
| `public.create_report(public.report_target_type, uuid, text, text)` | Validates target existence & visibility to caller + deduplicates open reports + logs `audit_events` | `authenticated`, `service_role` |
| `public.handle_new_user()`, `public.prevent_audit_mutation()`, & counter triggers | Internal trigger functions | Trigger engine only (`REVOKE ALL FROM PUBLIC, anon, authenticated`) |
| `public.log_audit_event(...)` | Appends immutable row into `public.audit_events` | `service_role` & internal `SECURITY DEFINER` triggers/RPCs only |

---

## 12. `book_files` Status & Malware Scan Transition Matrix

| From Status | To Status | Authorized Actor | Preconditions & Side Effects | Required Audit / Moderation Records |
|---|---|---|---|---|
| *(new)* | `uploading` (`scan: not_scanned`) | Edge `/pdf-upload-init` (`service_role`) on behalf of authenticated non-suspended user | Valid `book_id`, `legal_basis`, `license_name`, `rights_statement` (>=20 chars), `attestation_accepted_at`, `size_bytes <= 104857600`; uploaded to quarantine prefix | `audit_events`: `pdf.upload_initialized` |
| `uploading` | `pending_review` (`scan: scanning`) | Edge `/pdf-finalize` (`service_role`) on behalf of `uploader_id` | Valid `%PDF-` magic bytes, `application/pdf` MIME, `size_bytes <= 104857600`, `sha256_hash` NOT matching prior `revoked`/`taken_down`/`infected` hash; enqueues malware scan | `audit_events`: `pdf.submitted` |
| `uploading` | `rejected` *(or deleted if unsubmitted)* | Edge `/pdf-finalize` (`service_role`) | Failed magic bytes/size validation (object deleted) OR `sha256_hash` matches blocklisted takedown/malware hash (object deleted) | `audit_events`: `pdf.validation_failed` or `pdf.blocked_hash_match` |
| `pending_review` (`scan: scanning`/`scan_failed`) | `pending_review` (`scan: clean` \| `scan_failed`) | Malware scanner worker (`service_role`) | Updates `malware_scan_status`, `malware_scanned_at`, `malware_scan_summary`. If `scan_failed`, file remains quarantined and approval/preview is blocked (fail-closed) | `audit_events`: `pdf.scan_clean` or `pdf.scan_failed` |
| `pending_review` (`scan: scanning`) | `rejected` (`scan: infected`) | Malware scanner worker (`service_role`) | Malware detected: transitions `status = 'rejected'`, **deletes binary object from storage**, preserves `sha256_hash` blocklist record, notifies uploader | `moderation_records` (`reject`) + `audit_events` (`pdf.malware_detected`) |
| `pending_review` | `approved` | `moderator` or `admin` via Edge `/moderate-item` | **Requires `malware_scan_status = 'clean'`** and rights verification passed; sets `reviewed_by`, `reviewed_at`; trigger locks `books` row and updates `books.has_approved_pdf = true`; notifies uploader | `moderation_records` (`approve`) + `audit_events` (`pdf.approved`) |
| `pending_review` | `rejected` | `moderator` or `admin` via Edge `/moderate-item` | Non-empty `rejection_reason` required; sets `reviewed_by`, `reviewed_at`; notifies uploader | `moderation_records` (`reject`) + `audit_events` (`pdf.rejected`) |
| `approved` | `revoked` | `moderator`, `admin`, or `uploader_id` (self-withdrawal) via Edge `/moderate-item` | Non-empty reason required; recalculates `books.has_approved_pdf` under parent lock; future `/pdf-access` calls denied (`403`); previously issued `120s` signed URLs expire naturally | `moderation_records` (`revoke`) + `audit_events` (`pdf.revoked`) |
| `approved` | `taken_down` | `moderator` or `admin` via Edge `/moderate-item` | Non-empty takedown reason required; recalculates `books.has_approved_pdf` under parent lock; future `/pdf-access` calls denied (`403`); previously issued `120s` signed URLs expire naturally | `moderation_records` (`takedown`) + `audit_events` (`pdf.taken_down`) |
| `rejected` | *(any)* | **Disallowed** | Rejected submissions are terminal; uploader must initiate a new upload | N/A |
| `revoked` / `taken_down` | `approved` | **`admin` ONLY** via Edge `/moderate-item` | **Requires `malware_scan_status = 'clean'`** + formal appeal reinstatement notes; recalculates `books.has_approved_pdf` under parent lock | `moderation_records` (`reinstate`) + `audit_events` (`pdf.reinstated`) |

---

## 13. Review Findings Resolved

1. **Row-level vs. column-level exposure:** Added restricted views (`public.profile_identities`, `public.profile_details`, `public.approved_book_files`) and restricted base `profiles`/`book_files` `SELECT` to owners/moderators so `storage_path`, `storage_bucket`, `sha256_hash`, `role`, `is_suspended`, and private fields never leak publicly.
2. **Community ownership consistency:** Added `create_community()` atomic creation, `idx_community_single_owner` partial unique index, owner-protection trigger on `community_members`, `transfer_community_ownership()`, and `update_community_member_role()`.
3. **Strict 2-participant DM invariant:** Replaced nullable `dm_pair_key` with `participant_low_id < participant_high_id`, `UNIQUE (participant_low_id, participant_high_id)`, generated `dm_pair_key`, revoked direct `conversation_members` writes, and added a 2-member trigger guard.
4. **Denormalized counters & initial book-request vote:** Documented exact triggers/RPCs for all 8 counter groups and replaced default `votes_count = 1` with `create_book_request()` inserting the initial `book_request_votes` row.
5. **Review visibility alignment:** Aligned `reviews` visibility with `can_view_profile(user_id)` and `user_settings.show_reading_activity`.
6. **Moderator/admin column restrictions:** Scoped moderator and admin update rights to explicit columns (`moderation_records`/`audit_events` logged), preventing identity or ownership tampering.
7. **Complete `book_files` transition matrix:** Documented every allowed/disallowed state transition, actor, precondition, and required audit/moderation record.
8. **Hardened `SECURITY DEFINER` functions:** Enforced `SET search_path = ''`, full schema qualification, `REVOKE ALL FROM PUBLIC`, and explicit caller grants (`anon`, `authenticated`, `service_role`).
9. **Polymorphic report validation:** Replaced direct `reports` table `INSERT` with `create_report()` RPC validating target existence, visibility to caller, and open-report deduplication.
10. **Precise blocking behavior:** Defined bidirectional follow cleanup, DM initiation rejection, existing DM thread preservation with message send/read restrictions, community message filtering, and profile/feed isolation.
11. **FK, deletion, uniqueness & index audit:** Added `idx_user_blocks_reverse`, `authors` `pg_trgm` index, reverse junction indexes, `reply_to_id` same-channel trigger, and safe `ON DELETE` rules across all tables.
12. **Public browsing safety:** Verified `anon` can browse public catalog, public communities, and public profile summaries without exposing private user data or private storage paths.

---

## 14. Final Security Review Findings

1. **Restricted database views security model:** Explicitly specified default `security_invoker = false` (view-owner execution) combined with `WITH (security_barrier = true)`, base-table `REVOKE` from `PUBLIC`/`anon`, and self/moderator-only `SELECT` RLS on `profiles`, `book_files`, and `book_requests`—avoiding both the 0-row lockout of `security_invoker = true` and the column-grant leaks of opening base tables.
2. **Private community media separation:** Split `community-media` into `community-media-public` (for `visibility = 'public'` communities only) and `community-media-private` (`public = false` for `visibility = 'private'` communities), gated by membership checks and short-lived signed URLs via `/community-media-access`.
3. **PDF quarantine & malware scanning:** Documented why `%PDF-` magic-byte and MIME validation do not establish file safety, added `malware_scan_status`/`malware_scanned_at`/`malware_scan_summary` to `book_files`, required `'clean'` status before moderator approval or preview, and enforced fail-closed quarantine on `scan_failed` and object deletion + hash blocklisting on `infected`.
4. **Concurrent counter consistency:** Added explicit `SELECT ... FOR UPDATE` parent-row locking before recomputation in `books` and `posts` aggregate triggers, deterministic ascending-UUID `FOR UPDATE` locking across `profiles` in the `follows` trigger to prevent mutual-follow deadlocks, and atomic single-row deltas for remaining counters.
5. **Public `book_requests` & `book_request_votes` privacy:** Restricted base-table `book_requests` `SELECT` to requester/moderators, restricted `book_request_votes` `SELECT` to voter/moderators, and introduced `public.public_book_requests` omitting `requester_id` and `notes`.
6. **True `audit_events` immutability:** Revoked `UPDATE`, `DELETE`, and `TRUNCATE` from all roles including `service_role`, added `prevent_audit_mutation()` `BEFORE UPDATE OR DELETE` trigger blocking even `service_role` mutations, and removed `ON DELETE SET NULL` cascading FK updates on `audit_events.actor_id` so account deletions never fail or mutate audit history.
