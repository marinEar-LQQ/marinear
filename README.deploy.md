# marinEar — 배포 배관 가이드 (Vercel + Supabase, 서버리스)

이 저장소는 **배포 배관(plumbing) 스캐폴드**입니다. 상시 백엔드 서버 없이
**Vercel(PWA) + Supabase(DB·Storage)** 로만 동작하도록 배선되어 있습니다. 실제
marinEar 기능과 브라우저 분석 엔진은 별도 개발 코드로 `frontend/src/*` 를 교체하면 됩니다.

```
INNOHACK2026/
├─ frontend/        React + Vite PWA  → Vercel
├─ supabase/        schema.sql / seed.sql → Supabase (SQL Editor)
├─ scripts/         data.go.kr → Supabase 1회성 적재 (로컬 실행, 배포 안 함)
└─ *.pdf            기술설명서 v1.0
```

## 왜 서버가 없나 (설명서 기반)

marinEar는 **오프라인 우선 PWA**입니다. 잡음완화·ASR·비교·번역 등 핵심 추론은
브라우저 Web Worker 엔진이 직접 실행합니다. 따라서:

| 필요 | 서버 없이 처리 |
|---|---|
| 분석/추론 | 브라우저 엔진(ONNX Runtime Web / Transformers.js) |
| 모델 파일 | **Supabase Storage** 또는 **Hugging Face Hub** 에서 받아 Cache Storage에 캐시 |
| 장소 카탈로그·선박제원 | 브라우저가 **Supabase에 직접 쿼리**(Publishable 키 + RLS) |
| data.go.kr 공공데이터 | **미리 Supabase에 적재**(`scripts/`) → 브라우저는 Supabase만 읽음 |

> data.go.kr 키는 브라우저에 넣지 않습니다. `scripts/`로 로컬에서 1회 적재할 때만 씁니다.

---

## 0. 로컬에서 먼저 확인 (선택)

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local   # Supabase URL/Publishable 키 입력
npm run dev                         # http://localhost:5173
```

상태 페이지에서 Vercel=실행중, Supabase 배지를 확인하세요.

---

## 1. GitHub

이미 `marinEar-LQQ/marinear` (main)에 올라가 있습니다. 변경 후에는 커밋/푸시만 하면
Vercel이 자동 재배포합니다.

---

## 2. Supabase

`supabase/README.md` 참고.
1. 프로젝트 생성 (Region: Seoul) — ✅ 완료 (`INNOHACK-Marinear`)
2. **Settings → API** 에서 값 확인:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Publishable key** → `VITE_SUPABASE_ANON_KEY` (공개 OK, RLS 보호)
   - **Secret key** → 적재 스크립트용(`SUPABASE_SECRET_KEY`), **비밀**
3. (선택) 공공데이터를 적재하려면 **SQL Editor** 에서 `supabase/schema.sql` 실행 →
   `scripts/` 로 data.go.kr 적재 (아래 4번)
4. (선택) **Storage** 에서 모델용 공개 버킷(예: `models`) 생성 → 브라우저가 다운로드·캐시

---

## 3. Vercel (프론트)

1. https://vercel.com → **Add New → Project** → `marinEar-LQQ/marinear` import
   - private 레포라 GitHub 조직 접근 승인이 한 번 필요할 수 있습니다.
2. **Root Directory = `frontend`** 로 지정 (중요! 모노레포)
   - Framework: Vite 자동 인식, Build: `npm run build`, Output: `dist`
3. **Settings → Environment Variables**:
   - `VITE_SUPABASE_URL` = `https://isxfyywxoxzqskpicpyr.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = Supabase **Publishable** 키
4. Deploy 후 접속 → 상태 페이지에서 Vercel·Supabase 배지가 **OK**면 배관 완료

---

## 4. (선택) 공공데이터 미리 적재 — `scripts/`

서버 없이 브라우저가 선박제원을 읽게 하려면 미리 Supabase에 넣어둡니다.
`scripts/README.md` 참고. 로컬에서만 실행하며 배포되지 않습니다.

---

## 환경변수 한눈에

| 변수 | 위치 | 공개 여부 |
|---|---|---|
| `VITE_SUPABASE_URL` | Vercel / frontend | 공개 |
| `VITE_SUPABASE_ANON_KEY` (Publishable) | Vercel / frontend | 공개(RLS로 보호) |
| `SUPABASE_SECRET_KEY` | 로컬 `scripts/.env` | **비밀** |
| `DATA_GO_KR_SERVICE_KEY` | 로컬 `scripts/.env` | **비밀** |
| `DATA_GO_KR_VESSEL_BASE` | 로컬 `scripts/.env` | — |

> `.env`는 절대 커밋하지 마세요(`.gitignore`로 차단됨). 공개 키는 Vercel 대시보드에만,
> 비밀 키는 로컬 `scripts/.env`에만 둡니다.
