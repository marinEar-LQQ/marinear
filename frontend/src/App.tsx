import { useEffect, useState } from "react";
import { env } from "./lib/env";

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
 * Deployment plumbing status page — DB-less (Vercel only).
 * Confirms the PWA runs over HTTPS and can load bundled static reference data
 * (which the service worker caches for offline use). No backend, no DB.
 * Scaffolding only — the real app shell + in-browser engine replace this
 * (src/features/*, src/engine/*).
 */
export function App() {
  const [data, setData] = useState<Probe>({ state: "loading", detail: "" });

  useEffect(() => {
    fetch(env.dataManifest)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((j: { terminals?: unknown[]; catalogVersion?: string }) => {
        const n = Array.isArray(j.terminals) ? j.terminals.length : 0;
        setData({
          state: "ok",
          detail: `${j.catalogVersion ?? "catalog"} · 터미널 ${n}개 로드`,
        });
      })
      .catch((e: Error) => setData({ state: "bad", detail: e.message }));
  }, []);

  return (
    <div className="wrap">
      <h1>marinEar · 배포 상태</h1>
      <p className="sub">Vercel 단독 · 서버/DB 없음 · 오프라인 우선 (스캐폴드)</p>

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
          <div className="name">정적 참조데이터 로드</div>
          <Badge probe={data} />
        </div>
        <div className="detail">{data.detail || env.dataManifest}</div>
        <div className="detail">
          번들된 JSON을 불러옵니다. 서비스워커가 캐시하면 오프라인에서도 열립니다.
        </div>
      </div>

      <p className="note">
        <strong>DB·서버 없음.</strong> 장소 카탈로그·선박제원은 정적 JSON으로 번들,
        모델은 HF Hub/Storage에서 받아 Cache Storage에 캐시, 작업·원음·일지는
        IndexedDB(로컬)에 저장합니다. 실제 marinEar 화면과 브라우저 분석 엔진은
        <code> src/features/*</code>, <code>src/engine/*</code>에 구현합니다.
      </p>
    </div>
  );
}
