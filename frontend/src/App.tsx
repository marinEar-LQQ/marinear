import { useEffect, useState } from "react";
import { env } from "./lib/env";

type Probe = { state: "idle" | "loading" | "ok" | "bad"; detail: string };

function Badge({ probe }: { probe: Probe }) {
  const cls = probe.state === "ok" ? "ok" : probe.state === "bad" ? "bad" : "warn";
  const label =
    probe.state === "ok" ? "OK" : probe.state === "bad" ? "실패" : probe.state === "loading" ? "확인중" : "미설정";
  return <span className={`badge ${cls}`}>{label}</span>;
}

function Card({ name, probe, note }: { name: string; probe: Probe; note: string }) {
  return (
    <div className="card">
      <div className="row">
        <div className="name">{name}</div>
        <Badge probe={probe} />
      </div>
      <div className="detail">{probe.detail || "—"}</div>
      <div className="detail">{note}</div>
    </div>
  );
}

/**
 * Deployment plumbing status page — Vercel + Render + Supabase.
 * Only checks that each pipe is wired. The team's real app replaces this.
 */
export function App() {
  const [server, setServer] = useState<Probe>({ state: "idle", detail: "VITE_API_BASE_URL 미설정" });
  const [db, setDb] = useState<Probe>({ state: "idle", detail: "VITE_SUPABASE_URL / ANON_KEY 미설정" });

  useEffect(() => {
    if (!env.hasApi) return;
    setServer({ state: "loading", detail: `${env.apiBaseUrl} (Render free 플랜은 깨어나는 데 최대 1분)` });
    fetch(`${env.apiBaseUrl}/health`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<{ supabase: boolean; dataGoKrKey: boolean }>;
      })
      .then((h) =>
        setServer({
          state: "ok",
          detail: `${env.apiBaseUrl} · 서버→Supabase ${h.supabase ? "연결" : "안 됨"} · data.go.kr 키 ${h.dataGoKrKey ? "있음" : "없음"}`,
        }),
      )
      .catch((e: Error) => setServer({ state: "bad", detail: `${env.apiBaseUrl} · ${e.message}` }));
  }, []);

  useEffect(() => {
    if (!env.hasSupabase) return;
    setDb({ state: "loading", detail: env.supabaseUrl });
    fetch(`${env.supabaseUrl}/auth/v1/health`, { headers: { apikey: env.supabaseAnonKey } })
      .then((r) => setDb({ state: r.ok ? "ok" : "bad", detail: `${env.supabaseUrl} · HTTP ${r.status}` }))
      .catch((e: Error) => setDb({ state: "bad", detail: e.message }));
  }, []);

  return (
    <div className="wrap">
      <h1>marinEar · 배포 상태</h1>
      <p className="sub">Vercel · Render · Supabase 연결 점검</p>

      <Card
        name="Vercel (이 화면)"
        probe={{ state: "ok", detail: "빌드·배포·HTTPS 정상" }}
        note="이 페이지가 열리면 프론트 배포가 된 것입니다."
      />
      <Card name="Render 서버 (/health)" probe={server} note="브라우저 → Render 호출 + CORS 확인" />
      <Card name="Supabase" probe={db} note="브라우저 → Supabase (Publishable 키) 연결 확인" />

      <p className="note">배포 배관 확인용 페이지입니다. 팀 앱으로 교체하세요.</p>
    </div>
  );
}
