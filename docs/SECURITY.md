# Security Architecture & RLS Policy Specification — BOOKVERSE

> **Security Posture:** Zero Client Trust. All authorization, rights gating, block enforcement, and role checks are enforced in PostgreSQL RLS, restricted views, column-level privileges, hardened `SECURITY DEFINER` RPCs, and Supabase Edge Functions.

---

## 1. Core Security Non-Negotiables

1. **No `service_role` Key in Client Code:** `SUPABASE_SERVICE_ROLE_KEY` must never appear in `apps/web` browser bundles (`NEXT_PUBLIC_*`) or `apps/mobile` (`EXPO_PUBLIC_*`).
2. **RLS Everywhere:** Every table in `public` schema has `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`. Default deny if no policy matches.
3. **No Column Leakage via Row-Level `SELECT`:** Because RLS filters rows rather than columns, `anon` and general `authenticated` users do **not** have direct `SELECT` access on `public.profiles`, `public.book_files`, or `public.book_requests`. They query the restricted views `public.profile_identities`, `public.profile_details`, `public.approved_book_files`, and `public.public_book_requests` (Section 2.6).
4. **Private-by-Default PDFs:** All uploaded PDFs live exclusively in the private `book-pdfs-private` bucket. Never create a public bucket for PDF uploads.
5. **Privilege & Counter Column Protection:** Users (and moderators, except for explicitly authorized fields) cannot modify `profiles.role`, `profiles.is_suspended`, `profiles.followers_count`, `profiles.following_count`, `book_files.status`, `book_files.reviewed_by`, `books.average_rating`, `books.ratings_count`, `books.has_approved_pdf`, `communities.owner_id`, `communities.members_count`, `posts.comments_count`, `posts.reactions_count`, or `book_requests.votes_count` via direct `UPDATE`. Enforced via `REVOKE UPDATE` + column-scoped `GRANT UPDATE` + `BEFORE UPDATE` triggers.
6. **Block Isolation:** Blocking removes mutual follows and enforces isolation across profiles, feeds, reviews, DMs, and community chat (Section 5).
7. **Public Browsing vs. Authenticated Actions:** `anon` role has read-only access strictly to public catalog tables, `public.approved_book_files`, `public.profile_identities`, `public.profile_details` (for `'public'` profiles), `reviews` (when `can_view_reading_activity` permits), `public.public_book_requests` (omitting `requester_id` and `notes`), and `visibility = 'public'` communities (`communities`, `channels`, non-blocked `messages`). All mutations, PDF downloads (`/pdf-access`), private community media access (`/community-media-access`), PDF uploads, posting, following, messaging, and restricted community access require an authenticated JWT.

---

## 2. Row Level Security (RLS) & View Access Matrix

> **Hardened `SECURITY DEFINER` Guard Functions:** All helper guards use `SET search_path = ''`, fully qualify all objects (`public.*`, `auth.uid()`), have `REVOKE ALL FROM PUBLIC`, and handle `NULL` (`anon`) safely (`is_blocked_between` returns `false` if either argument is `NULL`; `is_community_member`, `has_community_role`, and `is_platform_moderator` return `false` when `auth.uid() IS NULL`).

### 2.1 Identity & Privacy Tables
| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
|---|---|---|---|---|
| `profiles` | **Self or Moderator/Admin only:** `auth.uid() = id OR public.is_platform_moderator()`. Cross-user/public reads go through `profile_identities` / `profile_details` views. | Trigger-only (`handle_new_user`), no direct client `INSERT`. | **Self (`auth.uid() = id`)** via column-restricted `GRANT UPDATE (username, display_name, bio, avatar_url, onboarding_completed)`. Moderators/admins cannot edit user identity fields; suspension/role changes happen only via privileged RPCs (Section 3). | Auth admin deletion flow only. |
| `interests` | Public read (`true`). | Admin (`service_role` / admin RPC) only. | Admin only. | Admin only. |
| `user_interests` | `public.can_view_profile(user_id)`. | `auth.uid() = user_id`. | None (delete/insert). | `auth.uid() = user_id`. |
| `follows` | `public.can_view_profile(follower_id) AND public.can_view_profile(following_id)` (or `auth.uid() IN (follower_id, following_id)`). | `auth.uid() = follower_id` AND NOT `public.is_blocked_between(follower_id, following_id)`. | None. | `auth.uid() = follower_id`. |
| `user_blocks` | `auth.uid() = blocker_id` ONLY (blocked users cannot enumerate who blocked them). | `auth.uid() = blocker_id`. | None. | `auth.uid() = blocker_id`. |
| `user_settings` | `auth.uid() = user_id` (DM & visibility checks read inside `SECURITY DEFINER` helpers). | Trigger-only. | `auth.uid() = user_id`. | Cascade only. |

### 2.2 Books, Shelves, Reviews & PDF Files
| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
|---|---|---|---|---|
| `books`, `authors`, `genres` | Public read (`true`). | Authenticated (`created_by = auth.uid()`) for `books`/`authors`; `genres` admin-curated. | Creator (`created_by = auth.uid()`, non-aggregate fields only) or `public.is_platform_moderator()` (catalog metadata only; `created_by` & aggregates immutable). | `public.is_platform_moderator()`. |
| `book_authors`, `book_genres` | Public read (`true`). | Book creator (`books.created_by = auth.uid()`) or `public.is_platform_moderator()`. | Book creator or `public.is_platform_moderator()`. | Book creator or `public.is_platform_moderator()`. |
| `book_files` | **Uploader or Moderator/Admin only:** `uploader_id = auth.uid() OR public.is_platform_moderator()`. Public/reader queries use `public.approved_book_files` view (no storage paths or hashes exposed). | **Edge Function (`service_role`) only** via `/pdf-upload-init`. | **Edge Function (`service_role`) only** via `/pdf-finalize` or `/moderate-item` (enforcing transition matrix & column restrictions). | `service_role` cleanup on failed upload, or `public.is_platform_moderator()` while `status = 'uploading'`. |
| `shelves` | `user_id = auth.uid()` OR (`is_public = true` AND `public.can_view_reading_activity(user_id)`). | `auth.uid() = user_id AND is_system = false`. | `auth.uid() = user_id` (`is_system`, `shelf_type`, `user_id` immutable). | `auth.uid() = user_id AND is_system = false`. |
| `shelf_items` | Owner OR parent shelf `is_public = true` & `public.can_view_reading_activity(user_id)`. | `auth.uid() = user_id` (composite FK enforces shelf ownership). | `auth.uid() = user_id`. | `auth.uid() = user_id`. |
| `reviews` | `user_id = auth.uid()` OR (`NOT public.is_blocked_between(auth.uid(), user_id) AND public.can_view_reading_activity(user_id)`). | `auth.uid() = user_id`. | `auth.uid() = user_id` (only `rating`, `title`, `body`, `contains_spoilers`). | `auth.uid() = user_id` OR `public.is_platform_moderator()`. |
| `book_requests` | **Requester or Moderator/Admin only:** `requester_id = auth.uid() OR public.is_platform_moderator()`. Public queries use `public.public_book_requests` view (omits `requester_id` and `notes`). | **RPC `create_book_request()` only**. | Requester (title/author/isbn/notes while `open`) or `public.is_platform_moderator()` (`status`, `fulfilled_book_id` ONLY). | Requester (while `open`). |
| `book_request_votes` | **Voter or Moderator/Admin only:** `user_id = auth.uid() OR public.is_platform_moderator()` (prevents enumerating voters). | `auth.uid() = user_id`. | None. | `auth.uid() = user_id`. |

### 2.3 Communities & Realtime Channels
| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
|---|---|---|---|---|
| `communities` | `visibility = 'public'` OR `public.is_community_member(id)`. | **RPC `create_community()` only** (atomic creation of community + `owner` membership + default channels). | `public.has_community_role(id, ARRAY['owner','admin'])` (name, description, visibility, icon/banner only; `owner_id` & `members_count` immutable). | `owner_id = auth.uid()`. |
| `community_members` | Public community members visible to public/members; private visible to `public.is_community_member(community_id)`. | Self-join (`auth.uid() = user_id AND role = 'member'`) ONLY if `communities.visibility = 'public'`, OR `accept_community_invitation` RPC, OR `owner`/`admin` (inserting `'member'`/`'moderator'` only). | `update_community_member_role` RPC for roles; `owner`/`admin` for `is_muted`/`muted_until` (cannot mute `owner`, or `admin` muting another `admin`). | `user_id = auth.uid()` (non-owners only) OR `owner`/`admin` (hierarchy enforced; `owner` row protected by trigger). |
| `channels` | Public community or `public.is_community_member(community_id)`. | `public.has_community_role(community_id, ARRAY['owner','admin'])`. | `public.has_community_role(community_id, ARRAY['owner','admin'])`. | `public.has_community_role(community_id, ARRAY['owner','admin'])`. |
| `messages` | `deleted_at IS NULL` AND (public community or `public.is_community_member(community_id)`) AND NOT `public.is_blocked_between(auth.uid(), sender_id)`. | `auth.uid() = sender_id` AND `public.is_community_member(community_id)` AND NOT muted AND (`channel.type = 'text'` OR `public.has_community_role(community_id, ARRAY['owner','admin','moderator'])`). | `auth.uid() = sender_id` (edit `content` / `is_edited` / `deleted_at`) OR `public.has_community_role(..., ['owner','admin','moderator'])` (`deleted_at` ONLY). | Soft-delete preferred; hard delete `admin` only. |
| `message_reactions` | `EXISTS (SELECT 1 FROM public.messages m JOIN public.communities c ON c.id = m.community_id WHERE m.id = message_id AND m.deleted_at IS NULL AND (c.visibility = 'public' OR public.is_community_member(m.community_id)))`. | `auth.uid() = user_id` AND `EXISTS (SELECT 1 FROM public.messages m WHERE m.id = message_id AND m.deleted_at IS NULL AND public.is_community_member(m.community_id))`. | None. | `auth.uid() = user_id`. |
| `community_invitations` | Inviter, `invitee_id = auth.uid()`, or `owner`/`admin`. | `public.has_community_role(community_id, ARRAY['owner','admin'])`. | `owner`/`admin` (revoke) or `accept_community_invitation` RPC. | `owner`/`admin`. |

### 2.4 Social Feed & Direct Messaging
| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
|---|---|---|---|---|
| `posts` | `deleted_at IS NULL` AND `public.can_view_profile(author_id)`. | `auth.uid() = author_id`. | `auth.uid() = author_id` (content/quote fields) or `public.is_platform_moderator()` (`deleted_at` ONLY). | `auth.uid() = author_id` or `public.is_platform_moderator()`. |
| `post_comments` | `deleted_at IS NULL` AND parent post visible AND NOT `public.is_blocked_between(auth.uid(), author_id)`. | `auth.uid() = author_id` AND parent post visible AND NOT `public.is_blocked_between(auth.uid(), post.author_id)`. | `auth.uid() = author_id` (content) or `public.is_platform_moderator()` (`deleted_at` ONLY). | `auth.uid() = author_id` or `public.is_platform_moderator()`. |
| `post_reactions` | Parent post visible AND NOT `public.is_blocked_between(auth.uid(), user_id)`. | `auth.uid() = user_id` AND parent post visible AND NOT `public.is_blocked_between(auth.uid(), post.author_id)`. | None. | `auth.uid() = user_id`. |
| `post_book_links` | Parent post visible. | `EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.author_id = auth.uid())`. | None. | `EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.author_id = auth.uid())`. |
| `notifications` | `auth.uid() = user_id`. | Triggers / Edge Functions (`service_role`) only. | `auth.uid() = user_id` (`is_read`, `read_at` only). | `auth.uid() = user_id`. |
| `conversations` | `auth.uid() IN (participant_low_id, participant_high_id)` (and exists in `conversation_members`). | **RPC `get_or_create_dm_conversation` only** (enforces blocks & `allow_dms_from`, default `'followers'`). | Trigger-only (`last_message_at`). | None. |
| `conversation_members` | Participant of `conversation_id`. | **RPC `get_or_create_dm_conversation` only** (exactly 2 members). | `auth.uid() = user_id` (`last_read_at` only). | Cascade only. |
| `direct_messages` | Participant of `conversation_id` AND `deleted_at IS NULL` AND (`sender_id = auth.uid()` OR NOT `public.is_blocked_between(auth.uid(), sender_id)`). | `auth.uid() = sender_id` AND `EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND auth.uid() IN (c.participant_low_id, c.participant_high_id) AND NOT public.is_blocked_between(c.participant_low_id, c.participant_high_id))`. | `auth.uid() = sender_id` (edit `content` / `deleted_at`). | Soft-delete by sender. |

### 2.5 System, Moderation & Audit Tables
| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
|---|---|---|---|---|
| `reports` | `reporter_id = auth.uid()` OR `public.is_platform_moderator()`. | **RPC `create_report()` only** (validates target existence & visibility + deduplicates). | `public.is_platform_moderator()` (`status`, `assigned_to` ONLY). | None. |
| `moderation_records` | `public.is_platform_moderator()`. | Edge Function (`service_role`) / `public.is_platform_moderator()` via controlled RPC. | None (immutable). | None. |
| `audit_events` | `admin` ONLY (`EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin' AND p.is_suspended = false)`). | `public.log_audit_event()` (`SECURITY DEFINER`) / `service_role` `INSERT` ONLY. | **None — `REVOKE UPDATE` (incl. `service_role`) + `prevent_audit_mutation()` trigger**. | **None — `REVOKE DELETE, TRUNCATE` (incl. `service_role`) + `prevent_audit_mutation()` trigger**. |
| `push_tokens` | `auth.uid() = user_id`. | `auth.uid() = user_id`. | `auth.uid() = user_id`. | `auth.uid() = user_id`. |

### 2.6 Restricted Public Views & Security Model
Because PostgreSQL RLS filters rows rather than columns—and column-level `GRANT SELECT (...)` applies per role rather than per row—`anon` and cross-user `authenticated` callers are barred from directly querying `public.profiles`, `public.book_files`, and `public.book_requests`:
- **Base-Table Lockout:** `REVOKE ALL ON public.profiles, public.book_files, public.book_requests FROM PUBLIC, anon;`. Direct `authenticated` `SELECT` RLS on those base tables allows only self/uploader/requester or `public.is_platform_moderator()`.
- **View Security Model (`security_invoker = false` + `WITH (security_barrier = true)`):** Using `security_invoker = true` would fail with 0 rows for cross-user reads under self-only base RLS, whereas loosening base RLS would expose sensitive columns (`role`, `storage_path`, `requester_id`) during self-reads. Instead, each restricted view runs with intentionally elevated view-owner privileges (`security_invoker = false`), enforces `WITH (security_barrier = true)` to block leaky-expression pushdown, and embeds the exact row-level authorization predicate inside its own `WHERE` clause:
  - `public.profile_identities`: `GRANT SELECT TO anon, authenticated;` (`id, username, display_name, avatar_url` where `is_suspended = false AND NOT public.is_blocked_between(auth.uid(), id)`).
  - `public.profile_details`: `GRANT SELECT TO anon, authenticated;` (`id, username, display_name, bio, avatar_url, followers_count, following_count, created_at` where `public.can_view_profile(id)`).
  - `public.approved_book_files`: `GRANT SELECT TO anon, authenticated;` (`id, book_id, original_filename, mime_type, size_bytes, page_count, legal_basis, license_name, rights_source_url, created_at` where `status = 'approved' AND malware_scan_status = 'clean'`; **never** exposes `storage_bucket`, `storage_path`, `sha256_hash`, `malware_scan_*`, `uploader_id`, `reviewed_by`, `reviewed_at`, `rejection_reason`, or `rights_statement`).
  - `public.public_book_requests`: `GRANT SELECT TO anon, authenticated;` (`id, title, author_name, isbn, status, fulfilled_book_id, votes_count, created_at, updated_at`; **never** exposes `requester_id` or `notes`).

---

## 3. Moderator & Admin Column-Level Restrictions

Moderators (`role = 'moderator'`) and Admins (`role = 'admin'`) operate under least-privilege boundaries:
- **`profiles`:**
  - Moderators can **only** toggle `is_suspended` on `role = 'user'` accounts via a privileged Edge Function/RPC (`audit_events` logged). Moderators cannot change `role`, suspend another `moderator`/`admin`, or modify `username`, `display_name`, `bio`, `avatar_url`, or counters.
  - Admins can update `role` and `is_suspended` via privileged admin RPC/Edge Function (`audit_events` logged). Neither moderators nor admins can directly edit another user's identity text (`username`, `display_name`, `bio`).
- **`book_files`:** Moderators/admins may transition `status`, `reviewed_by`, `reviewed_at`, and `rejection_reason` **only** through `/moderate-item` (following the transition matrix in `DATABASE_SCHEMA.md` Section 12). Uploader legal declarations (`legal_basis`, `license_name`, `rights_statement`, `attestation_accepted_at`), `uploader_id`, `storage_path`, and `sha256_hash` are immutable.
- **`posts` & `post_comments`:** Moderators/admins may set `deleted_at` (soft-takedown) only; they cannot alter `content`, `quote_text`, or `author_id`.
- **`books` & `book_requests`:** Moderators/admins may edit catalog fields on `books` (excluding `created_by` and trigger-maintained aggregates) and `status`/`fulfilled_book_id` on `book_requests` (excluding `requester_id` and `votes_count`).
- **`reports`:** Moderators/admins may update `status` and `assigned_to` only; `reporter_id`, `target_type`, `target_id`, `reason_category`, and `details` are immutable.

---

## 4. Supabase Storage Security

1. **`book-pdfs-private` (`public = false`):**
   - Zero anonymous or general authenticated `SELECT`/`INSERT` storage policies.
   - Uploads use a single-use signed upload URL generated by `/pdf-upload-init` (`<= 100 MB` / `104857600` bytes) under `quarantine/{uploader_id}/{file_id}.pdf`.
   - Reads/downloads use a short-lived (`120s`) signed URL generated by `/pdf-access` for **authenticated** users after verifying `book_files.status = 'approved'` AND `book_files.malware_scan_status = 'clean'` (moderator inspection also requires `malware_scan_status = 'clean'`). Offline caching is out of scope for MVP.
2. **`avatars` (`public = true`):** `image/jpeg`, `image/png`, `image/webp`; max 5 MB; writable only under `{auth.uid()}/*`.
3. **`book-covers` (`public = true`):** `image/jpeg`, `image/png`, `image/webp`; max 5 MB; path convention `{auth.uid()}/{book_id}/*`, writable only by the uploading user (`(storage.foldername(name))[1] = auth.uid()::text`) or `service_role`.
4. **`community-media-public` (`public = true`):** `image/jpeg`, `image/png`, `image/webp`; max 5 MB; path convention `{community_id}/*`, writable only when `public.has_community_role(community_id, ARRAY['owner','admin'])` AND `communities.visibility = 'public'`.
5. **`community-media-private` (`public = false`):**
   - Exclusively stores icons, banners, and media for `communities.visibility = 'private'`. Zero anonymous or direct public `SELECT` storage policies.
   - Uploads (`image/jpeg`, `image/png`, `image/webp`; max 5 MB) under `{community_id}/*` allowed only when `public.has_community_role(community_id, ARRAY['owner','admin'])`.
   - Reads are served strictly via controlled Edge Function (`/community-media-access`) which verifies an authenticated JWT and `public.is_community_member(community_id)` in PostgreSQL before issuing a short-lived (`300s`) signed URL. If a community transitions from `public` to `private`, its assets must be migrated to `community-media-private` and removed from the public bucket.

---

## 5. Blocking Behavior Across All Surfaces

When user A blocks user B (`user_blocks(blocker_id = A, blocked_id = B)`):
1. **Follows:** `AFTER INSERT` trigger deletes `(A, B)` and `(B, A)` from `follows` immediately; new follow attempts in either direction fail RLS.
2. **Profiles & Discovery:** `profile_identities`, `profile_details`, `user_interests`, `shelves`, and People Discovery queries hide A from B and B from A. Neither can see `user_blocks` rows created by the other.
3. **Feed, Posts, Comments, Reactions & Reviews:** A and B cannot view each other's `posts`, `post_comments`, `post_reactions`, or `reviews`, nor comment/react on each other's posts.
4. **Direct Messages:**
   - **New DMs:** `get_or_create_dm_conversation` denies conversation creation between A and B.
   - **Existing DM Threads:** The `conversations` record is preserved (avoiding destructive history loss if unblocked later), **but** while blocked: `direct_messages` `INSERT` is denied by RLS, and `direct_messages` `SELECT` hides messages sent by the other blocked/blocking user.
5. **Community Chat:** In shared communities, `messages` `SELECT` filters out messages sent between A and B (`NOT public.is_blocked_between(auth.uid(), sender_id)`), while unaffected members continue viewing normal channel flow.

---

## 6. PDF Legal & Moderation Safeguards

1. **Mandatory Rights Declaration:** `legal_basis`, `license_name`, `rights_statement` (min 20 chars), and `attestation_accepted_at` are required before `/pdf-upload-init` issues an upload URL.
2. **Server-Side File Verification (`/pdf-finalize`) & Malware Scanning Limitation:**
   - `/pdf-finalize` verifies `%PDF-` magic bytes (`0x25 0x50 0x44 0x46 0x2D`), `application/pdf` MIME, and `size_bytes <= 104857600` (`100 MB`), and computes `sha256_hash`.
   - **Important Security Fact:** Magic-byte and MIME validation **only** check the leading file header and content type; they **do not** establish file safety, as malicious PDFs (embedded JavaScript/actions, launch commands, polyglots, or parser exploits) carry valid `%PDF-` headers.
   - Matches against previously `revoked`, `taken_down`, or `infected` SHA-256 hashes are automatically rejected (`status = 'rejected'`), deleted from storage, and logged to `audit_events`.
3. **Quarantine, Malware Scanning & Moderation (Fail-Closed):**
   - Validated uploads enter `status = 'pending_review'` and `malware_scan_status = 'scanning'` inside the private quarantine prefix, invisible in `approved_book_files` and denied (`403`) by `/pdf-access`.
   - **Clean Scan (`clean`):** Required before any moderator approval (`pending_review -> approved`) or moderator `/pdf-access` inspection URL issuance.
   - **Infected (`infected`):** Immediately transitions `status = 'rejected'`, **deletes the binary object from `book-pdfs-private`**, retains the `sha256_hash` blocklist entry, logs `moderation_records` + `audit_events` (`pdf.malware_detected`), and notifies the uploader.
   - **Scan Failure / Scanner Unavailable (`scan_failed`):** File remains quarantined (`pending_review`, `malware_scan_status = 'scan_failed'`); moderator approval and `/pdf-access` (including moderator preview) remain **strictly blocked** (fail-closed) until a retry scan succeeds with `malware_scan_status = 'clean'`.
4. **Takedown & Signed URL Expiration Semantics:**
   - Setting `book_files.status = 'taken_down'` or `'revoked'` recalculates `books.has_approved_pdf` and denies all **subsequent** `/pdf-access` requests (`403`).
   - **Important Storage Limitation:** In standard Supabase Storage, a previously issued signed URL cannot be revoked early once generated and remains usable until its TTL expires. Keeping the signed URL expiration short (`120s`) bounds the exposure window while enforcing authorization before every new URL issuance.

---

## 7. Threat Model & Mitigations

| Threat / Risk | Impact | Mitigation |
|---|---|---|
| **Leaking `service_role` key** | Full RLS bypass & storage exposure | Never expose in `apps/web` client or `apps/mobile`; store only in Supabase Edge Function secrets; enforce CI secret-scanning check. |
| **Column leakage via row-level RLS** | Exposure of `storage_path`, `sha256_hash`, `role`, or `bio` | Revoke direct `SELECT` on `profiles`/`book_files` for `anon` and cross-user `authenticated`; expose only `profile_identities`, `profile_details`, and `approved_book_files` views. |
| **Bypassing PDF moderation** | Pirated/unlicensed PDFs publicly accessible | `book-pdfs-private` bucket has `public = false`; `/pdf-access` requires Auth and checks `status = 'approved'` before signing; `120s` URL TTL bounds any already-issued URLs until expiry. |
| **`SECURITY DEFINER` search_path hijacking** | Privilege escalation inside helper functions | Pin `SET search_path = ''`, fully qualify all references (`public.*`, `pg_catalog.*`), `REVOKE ALL FROM PUBLIC`, grant minimal roles only. |
| **Polymorphic report probing / spam** | Enumerating private IDs or flooding moderation queue | Enforce `create_report()` RPC checking target existence + caller visibility + partial unique index deduplicating open reports. |
| **Fake file extension / malicious PDF payload** | Malware distribution via crafted PDFs | `/pdf-finalize` checks `%PDF-` magic bytes, MIME, and `100 MB` limit, then quarantines for mandatory AV malware scan (`malware_scan_status = 'clean'` required before preview or approval; fail-closed on scan failure, object deleted + hash blocklisted on `infected`). |
| **Audit log tampering (even via `service_role` path)** | Loss of forensic integrity | `REVOKE UPDATE, DELETE, TRUNCATE ON public.audit_events` from all roles including `service_role` + `prevent_audit_mutation()` `BEFORE UPDATE OR DELETE` trigger + no cascading FK `ON DELETE SET NULL` on `actor_id`. |
| **Concurrent counter / rating race conditions** | Stale `average_rating` or deadlocks | Parent-row `FOR UPDATE` locking in recomputation triggers (`books`, `posts`), ascending-UUID `FOR UPDATE` locking on `profiles` in `follows` trigger, and atomic deltas elsewhere. |
| **Privilege / counter tampering** | Self-promotion to `admin`, faking votes/ratings, hijacking community ownership | Column-level `REVOKE UPDATE`, `BEFORE UPDATE` triggers, `idx_community_single_owner`, and atomic RPCs (`create_community`, `transfer_community_ownership`). |
| **XSS via reviews/posts/chat** | Script execution on Web | Render all user text as plain text or sanitized safe Markdown subset (`rehype-sanitize` / no raw `dangerouslySetInnerHTML`). |

---

## 8. Review Findings Resolved

1. **Restricted views & column privileges:** Restricted direct `profiles` and `book_files` `SELECT` to owners/moderators; added `profile_identities`, `profile_details`, and `approved_book_files` views hiding `storage_path`, `storage_bucket`, `sha256_hash`, `role`, and `is_suspended`.
2. **Community ownership consistency:** Mandated `create_community()` atomic creation, single-owner partial unique index, owner deletion/demotion protection trigger, `transfer_community_ownership()`, and `update_community_member_role()` hierarchy checks.
3. **2-participant DM integrity:** Enforced `participant_low_id < participant_high_id` + `UNIQUE` + generated `dm_pair_key`, revoked direct `conversation_members` writes, and added a 2-member trigger limit.
4. **Denormalized counters & initial request votes:** Specified trigger/RPC logic for all 8 counter groups and atomic `create_book_request()` vote creation.
5. **Review visibility alignment:** Gated individual `reviews` `SELECT` on `can_view_profile(user_id)` and `user_settings.show_reading_activity`.
6. **Moderator/admin column restrictions:** Scoped moderator/admin updates to explicit fields (`is_suspended`, `status`, `deleted_at`, catalog fields, report assignment/status), blocking edits to identity text, ownership, or uploader legal statements.
7. **Complete `book_files` transition matrix:** Referenced full state transition rules, actor authorization, preconditions, and required `moderation_records`/`audit_events`.
8. **Hardened `SECURITY DEFINER` functions:** Standardized `SET search_path = ''`, full schema qualification, `REVOKE ALL FROM PUBLIC`, and explicit `anon`/`authenticated`/`service_role` execute grants.
9. **Validated polymorphic reports:** Required `create_report()` RPC validating target existence/visibility and preventing duplicate open reports.
10. **Precise blocking matrix:** Specified exact behavior for follows, profiles, feeds, reviews, new vs. existing DM threads, and community chat.
11. **Schema integrity audit:** Verified FKs, `ON DELETE` rules, partial/composite unique constraints, and bidirectional/reverse indexes.
12. **Safe public browsing:** Verified `anon` read-only access covers public catalog, public communities, and public profile summaries with zero leakage of private user info or private PDF storage paths.

---

## 9. Final Security Review Findings

1. **Restricted views security model:** Documented default `security_invoker = false` + `WITH (security_barrier = true)` paired with base-table `REVOKE` and owner/moderator-only `SELECT` RLS on `profiles`, `book_files`, and `book_requests`—preventing both `security_invoker = true` lockouts and column-level leaks.
2. **Private community media isolation:** Split community storage into `community-media-public` and private `community-media-private` (`public = false`), requiring authenticated `is_community_member()` checks via `/community-media-access` before signing short-lived URLs.
3. **PDF malware scanning & quarantine:** Clarified that `%PDF-` magic-byte/MIME checks do not prove file safety; mandated server-side malware scanning (`malware_scan_status = 'clean'`) before approval or moderator inspection, fail-closed quarantine on `scan_failed`, and object deletion + hash blocklisting on `infected`.
4. **Concurrent counter consistency:** Added explicit `FOR UPDATE` parent-row locking in recomputation triggers (`books`, `posts`) and deterministic ascending-UUID locking on `profiles` in the `follows` trigger to prevent stale aggregates and deadlocks.
5. **Public `book_requests` & vote privacy:** Locked down base `book_requests` and `book_request_votes` tables and exposed `public.public_book_requests` omitting `requester_id` and `notes`.
6. **Audit event immutability:** Revoked `UPDATE`/`DELETE`/`TRUNCATE` from all roles including `service_role`, added `prevent_audit_mutation()` trigger blocking any modification, and removed cascading `ON DELETE SET NULL` updates on `audit_events.actor_id`.
