import { useEffect, useState } from "react";
import { env } from "./lib/env";
import { pingSupabase } from "./lib/supabase";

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
 * Deployment plumbing status page (Vercel + Supabase, no backend server).
 * Confirms the two pipes are wired: Vercel (this PWA runs over HTTPS) and
 * Supabase (read-only reference table via the Publishable key + RLS).
 * This is scaffolding, not a marinEar feature — the real app shell and the
 * in-browser analysis engine replace it (src/features/*, src/engine/*).
 */
export function App() {
  const [db, setDb] = useState<Probe>({ state: "idle", detail: "" });

  useEffect(() => {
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
      <p className="sub">Vercel · Supabase 배관 점검 (서버리스 · 스캐폴드)</p>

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
          <div className="name">Supabase (catalog_manifests)</div>
          <Badge probe={db} />
        </div>
        <div className="detail">{db.detail || "—"}</div>
        <div className="detail">
          브라우저가 Publishable 키로 Supabase에 직접 연결(RLS 보호). 별도 서버 없음.
        </div>
      </div>

      <p className="note">
        이 페이지는 <strong>배포 배관 확인용</strong>입니다. 실제 marinEar 화면
        (교신·재확인·작업 일지·오늘 작업·설정)과 브라우저 분석 엔진·모델 다운로드/
        오프라인 캐시는 <code>src/features/*</code>, <code>src/engine/*</code>에
        구현합니다. 모델은 Supabase Storage 또는 Hugging Face Hub에서 받아 Cache
        Storage에 캐시합니다.
      </p>
    </div>
  );
}
