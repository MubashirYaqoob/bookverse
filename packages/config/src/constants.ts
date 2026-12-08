export const PLATFORM_LIMITS = {
  maxPdfUploadBytes: 104_857_600, // 100 MB
  maxImageUploadBytes: 5_242_880, // 5 MB
  pdfSignedUrlTtlSeconds: 120,
  communityMediaSignedUrlTtlSeconds: 300,
  defaultPageSize: 20,
} as const;

export const STORAGE_BUCKETS = {
  bookPdfsPrivate: "book-pdfs-private",
  avatars: "avatars",
  bookCovers: "book-covers",
  communityMediaPublic: "community-media-public",
  communityMediaPrivate: "community-media-private",
} as const;
