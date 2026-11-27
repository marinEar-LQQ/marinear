// Central access to client env. DB-less build: no backend, no Supabase.
// Reference data (place catalog, vessel subset) ships as static JSON under
// /public/data and is cached by the service worker for offline use.

export const env = {
  // Path to the bundled reference-data manifest (served statically by Vercel).
  dataManifest: "/data/terminals.json",
};
