import { z } from "zod";

/**
 * Baseline identifier & pagination schemas shared across web, mobile, and edge handlers.
 * Feature-specific domain schemas are added in Milestones 1+.
 */
export const usernameHandleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, "Handle must be 3–30 lowercase letters, numbers, or underscores.");

export const cursorPaginationSchema = z.object({
  cursor: z.string().datetime().optional(),
  limit: z.number().int().min(1).max(50).default(20),
});

export type UsernameHandle = z.infer<typeof usernameHandleSchema>;
export type CursorPaginationInput = z.infer<typeof cursorPaginationSchema>;
