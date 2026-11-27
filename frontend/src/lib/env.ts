// Central access to client env (VITE_* only — these ship in the browser bundle).

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/+$/, "");
// Supabase Publishable key (or legacy anon key) — public by design, RLS-protected.
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

export const env = {
  apiBaseUrl: API_BASE_URL,
  hasApi: /^https?:\/\//.test(API_BASE_URL),

  supabaseUrl: SUPABASE_URL,
  supabaseAnonKey: SUPABASE_ANON_KEY,
  hasSupabase:
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("YOUR-PROJECT") &&
    SUPABASE_ANON_KEY.length > 0 &&
    !SUPABASE_ANON_KEY.includes("YOUR-SUPABASE"),
};
