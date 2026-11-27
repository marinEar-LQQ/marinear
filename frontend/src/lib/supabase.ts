import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

// Single shared Supabase client. Returns null when env is not configured yet,
// so the app degrades gracefully instead of throwing at import time.
export const supabase: SupabaseClient | null = env.hasSupabase
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { persistSession: false },
    })
  : null;

/**
 * Lightweight connectivity probe against a read-only reference table.
 * Used by the deployment status page to confirm the Supabase pipe works.
 */
export async function pingSupabase(): Promise<{ ok: boolean; detail: string }> {
  if (!supabase) return { ok: false, detail: "env 미설정" };
  try {
    const { error } = await supabase
      .from("catalog_manifests")
      .select("catalog_version", { count: "exact", head: true });
    if (error) return { ok: false, detail: error.message };
    return { ok: true, detail: "연결됨" };
  } catch (e) {
    return { ok: false, detail: e instanceof Error ? e.message : String(e) };
  }
}
