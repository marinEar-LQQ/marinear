// Central, validated access to client env. Keeps `import.meta.env` lookups in
// one place so missing config surfaces clearly instead of as silent undefined.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "";
// Supabase "Publishable key" (new format) — the old anon key equivalent.
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

export const env = {
  supabaseUrl: SUPABASE_URL,
  supabaseAnonKey: SUPABASE_ANON_KEY,
  /** True when both Supabase values look configured (not left as placeholders). */
  hasSupabase:
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("YOUR-PROJECT") &&
    SUPABASE_ANON_KEY.length > 0 &&
    !SUPABASE_ANON_KEY.includes("YOUR-SUPABASE"),
};
