export type PlatformRole = "user" | "moderator" | "admin";

export type ProfileVisibility = "public" | "followers_only" | "private";

export type DmPermission = "everyone" | "followers" | "mutuals" | "nobody";

export type LegalBasisType =
  | "public_domain"
  | "creative_commons"
  | "author_owned"
  | "explicit_permission";

export type BookFileStatus =
  | "uploading"
  | "pending_review"
  | "approved"
  | "rejected"
  | "revoked"
  | "taken_down";

export type MalwareScanStatus =
  | "not_scanned"
  | "scanning"
  | "clean"
  | "infected"
  | "scan_failed";

export type CommunityVisibility = "public" | "private";

export type CommunityRole = "owner" | "admin" | "moderator" | "member";

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

export interface ApiError {
  code: string;
  message: string;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };
