import { useEffect, useState } from "react";
import { env } from "./lib/env";
import { pingSupabase } from "./lib/supabase";
import { getHealth, type HealthResponse } from "./lib/api";

type Probe = { state: "idle" | "loading" | "ok" | "bad"; detail: string };

function Badge({ probe }: { probe: Probe }) {
  const cls = probe.state === "ok" ? "ok" : probe.state === "bad" ? "bad" : "warn";
  const label =
    probe.state === "ok"
      ? "OK"
      : probe.state === "bad"
        ? "실패"
        : probe.state === "loading"
          ? "확인중"
          : "미설정";
  return <span className={`badge ${cls}`}>{label}</span>;
}

/**
 * Deployment plumbing status page.
 * Confirms the three pipes are wired: Vercel (this app runs), Render (backend
 * /health), and Supabase (read-only reference table). This is scaffolding, not
 * a marinEar feature — replace with the real app shell (src/features/*).
 */
export function App() {
  const [api, setApi] = useState<Probe>({ state: "idle", detail: "" });
  const [db, setDb] = useState<Probe>({ state: "idle", detail: "" });
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    if (!env.hasApi) {
      setApi({ state: "idle", detail: "VITE_API_BASE_URL 미설정" });
    } else {
      setApi({ state: "loading", detail: env.apiBaseUrl });
      getHealth()
        .then((h) => {
          setHealth(h);
          setApi({ state: "ok", detail: `${env.apiBaseUrl} · ${h.service}` });
        })
        .catch((e: Error) => setApi({ state: "bad", detail: e.message }));
    }

    if (!env.hasSupabase) {
      setDb({ state: "idle", detail: "VITE_SUPABASE_URL / ANON_KEY 미설정" });
    } else {
      setDb({ state: "loading", detail: env.supabaseUrl });
      pingSupabase().then((r) =>
        setDb({ state: r.ok ? "ok" : "bad", detail: r.detail })
      );
    }
  }, []);

  return (
    <div className="wrap">
      <h1>marinEar · 배포 상태</h1>
      <p className="sub">Vercel · Render · Supabase 배관 점검 (스캐폴드)</p>

      <div className="card">
        <div className="row">
          <div className="name">Vercel (이 PWA)</div>
          <span className="badge ok">실행중</span>
        </div>
        <div className="detail">
          이 화면이 보이면 프론트엔드 빌드·배포·HTTPS가 정상입니다.
        </div>
      </div>

      <div className="card">
        <div className="row">
          <div className="name">Render 백엔드 /health</div>
          <Badge probe={api} />
        </div>
        <div className="detail">{api.detail || "—"}</div>
        {health && (
          <div className="detail">
            supabase: {health.supabase ? "연결" : "미연결"} · data.go.kr:{" "}
            {health.dataGoKr ? "키 설정됨" : "키 없음"}
          </div>
        )}
      </div>

      <div className="card">
        <div className="row">
          <div className="name">Supabase (catalog_manifests)</div>
          <Badge probe={db} />
        </div>
        <div className="detail">{db.detail || "—"}</div>
      </div>

      <p className="note">
        이 페이지는 <strong>배포 배관 확인용</strong>입니다. 실제 marinEar 화면
        (교신·재확인·작업 일지·오늘 작업·설정)과 브라우저 분석 엔진은
        <code> src/features/*</code>, <code>src/engine/*</code>에 구현합니다.
      </p>
    </div>
  );
}
