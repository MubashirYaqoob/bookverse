import { createClient, type SupabaseClient, type SupabaseClientOptions } from "@supabase/supabase-js";

export interface SupabaseConnectionConfig {
  url: string;
  anonKey: string;
  options?: SupabaseClientOptions<"public">;
}

/**
 * Shared client factory placeholder for Milestone 0.
 * Never accepts or embeds SUPABASE_SERVICE_ROLE_KEY.
 */
export function createBookverseClient(config: SupabaseConnectionConfig): SupabaseClient {
  if (!config.url || !config.anonKey) {
    throw new Error("Supabase URL and anon key are required to initialize the client.");
  }

  return createClient(config.url, config.anonKey, config.options);
}
