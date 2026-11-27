import { env } from "./env";

// Thin client for the (optional) Render backend. The core marinEar engine runs
// in-browser; this backend is for dev-verification endpoints and the data.go.kr
// proxy (which keeps the public-data API key server-side).

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!env.hasApi) throw new Error("API base URL 미설정");
  const res = await fetch(`${env.apiBaseUrl}${path}`, {
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export interface HealthResponse {
  status: string;
  service: string;
  supabase: boolean;
  dataGoKr: boolean;
}

/** Hits GET /health on the backend. Used by the status page. */
export function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/health");
}

/** Example proxied lookup: vessel particulars by name (data.go.kr, server-side key). */
export function lookupVessel(name: string) {
  const q = new URLSearchParams({ name });
  return request<unknown>(`/v1/public-data/vessels?${q.toString()}`);
}
