import { z } from "zod";

export const webPublicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NEXT_PUBLIC_BRAND_CODENAME: z.string().min(1).default("BOOKVERSE"),
});

export const mobilePublicEnvSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: z.string().url(),
  EXPO_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  EXPO_PUBLIC_APP_SCHEME: z.string().min(1).default("bookverse"),
  EXPO_PUBLIC_EAS_PROJECT_ID: z.string().optional(),
});

export type WebPublicEnv = z.infer<typeof webPublicEnvSchema>;
export type MobilePublicEnv = z.infer<typeof mobilePublicEnvSchema>;

export function parseWebPublicEnv(env: Record<string, string | undefined>): WebPublicEnv {
  return webPublicEnvSchema.parse(env);
}

export function parseMobilePublicEnv(env: Record<string, string | undefined>): MobilePublicEnv {
  return mobilePublicEnvSchema.parse(env);
}
