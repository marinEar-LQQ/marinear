# marinEar — 배포 배관 가이드 (Vercel · Render · Supabase)

이 저장소는 **배포 배관(plumbing) 스캐폴드**입니다. 세 서비스가 서로 연결되는지
확인하는 최소 골격이며, 실제 marinEar 기능(교신·재확인·작업 일지·오늘 작업·설정)과
브라우저 분석 엔진은 아직 들어 있지 않습니다.

```
INNOHACK2026/
├─ frontend/        React + Vite PWA  → Vercel
├─ backend/         FastAPI (보조)     → Render
├─ supabase/        schema.sql / seed.sql → Supabase
├─ render.yaml      Render Blueprint (repo 루트)
└─ *.pdf            기술설명서 v1.0
```

## 역할 분담 (설명서 기반)

| 서비스 | 담는 것 | 안 담는 것 |
|---|---|---|
| **Vercel** | PWA 정적 호스팅 + HTTPS(getUserMedia/PWA 필수) | — |
| **Render** | data.go.kr **프록시**(API키 서버보관), 카탈로그/모델 매니페스트, 개발검증 `/v1` | 핵심 추론(브라우저가 담당) |
| **Supabase** | 장소 카탈로그·선박제원·매니페스트(**공유 참조데이터**) | 원음·작업일지(로컬 IndexedDB 유지) |

> 핵심 분석(잡음완화·ASR·비교·번역)은 브라우저 Web Worker에서 실행됩니다. Render
> 백엔드와 Supabase는 **보조**이며, 이 둘이 없어도 오프라인 핵심 경로는 동작하도록
> 개발하는 것이 설명서의 목표입니다.

---

## 0. 로컬에서 먼저 확인 (선택)

```powershell
# 프론트
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev        # http://localhost:5173
```

```powershell
# 백엔드 (다른 터미널)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000   # http://localhost:8000/health
```

프론트 상태 페이지에서 Vercel=실행중, Render/Supabase 배지 상태를 확인하세요.

---

## 1. GitHub에 올리기 (Vercel·Render가 여기서 배포)

이 폴더는 아직 git 저장소가 아닙니다. 초기화 후 **새 GitHub 레포**에 푸시하세요:

```powershell
git init
git add .
git commit -m "chore: deployment plumbing (vercel/render/supabase)"
# 새 레포를 GitHub에서 만든 뒤:
git branch -M main
git remote add origin https://github.com/<org>/<repo>.git
git push -u origin main
```

> 조직명 후보(핸드오프 §7): `marivox`, `seavox-ai`, `clearvhf` 등.

---

## 2. Supabase

`supabase/README.md` 참고. 요약:
1. New project (Region: Seoul)
2. **SQL Editor** 에서 `supabase/schema.sql` → `supabase/seed.sql` 실행
3. **Settings → API** 에서 Project URL / anon key / service_role key 복사

---

## 3. Render (백엔드)

1. https://render.com → **New → Blueprint** → 이 GitHub 레포 선택
   (`render.yaml` 을 자동 인식, `rootDir: backend`)
2. 생성되는 `marinear-backend` 서비스의 **Environment** 탭에서 환경변수 입력:
   - `ALLOWED_ORIGINS` = `https://<your-vercel-app>.vercel.app,http://localhost:5173`
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - `DATA_GO_KR_SERVICE_KEY` (Decoding 키), `DATA_GO_KR_VESSEL_BASE` (활용신청한 API URL)
3. 배포 후 `https://marinear-backend.onrender.com/health` 가 `{"status":"ok", ...}` 반환하는지 확인
   - 무료 플랜은 유휴 시 **콜드스타트**(첫 요청 지연)가 있습니다.

> data.go.kr 응답은 API마다 파라미터명(serviceKey/ServiceKey, numOfRows 등)과
> JSON/XML 여부가 다릅니다. `backend/app/routers/public_data.py` 의 `params`를
> 활용신청한 실제 API 문서에 맞춰 조정하세요.

---

## 4. Vercel (프론트)

1. https://vercel.com → **Add New → Project** → 이 GitHub 레포 import
2. **Root Directory = `frontend`** 로 지정 (중요! 모노레포)
   - Framework: Vite 자동 인식, Build: `npm run build`, Output: `dist`
3. **Settings → Environment Variables**:
   - `VITE_API_BASE_URL` = `https://marinear-backend.onrender.com`
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
4. Deploy 후 접속 → 상태 페이지에서 세 배지가 모두 **OK**면 배관 완료
5. Vercel 배포 URL을 Render의 `ALLOWED_ORIGINS` 에 반영(없으면 CORS 차단)

---

## 환경변수 한눈에

| 변수 | 위치 | 공개 여부 |
|---|---|---|
| `VITE_API_BASE_URL` | Vercel / frontend | 공개(클라이언트) |
| `VITE_SUPABASE_URL` | Vercel / frontend | 공개 |
| `VITE_SUPABASE_ANON_KEY` | Vercel / frontend | 공개(RLS로 보호) |
| `ALLOWED_ORIGINS` | Render / backend | — |
| `SUPABASE_URL` | Render / backend | — |
| `SUPABASE_SERVICE_ROLE_KEY` | Render / backend | **비밀** |
| `DATA_GO_KR_SERVICE_KEY` | Render / backend | **비밀** |
| `DATA_GO_KR_VESSEL_BASE` | Render / backend | — |

> `.env`는 절대 커밋하지 마세요(`.gitignore`로 차단됨). 실제 키는 각 대시보드에만 입력합니다.
