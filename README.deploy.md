# marinEar — 모노레포 (frontend + backend)

팀 레포 두 개를 이력까지 포함해 한곳에 합친 레포입니다 (`git subtree`).

```
INNOHACK2026/
├─ frontend/   ← marinEar-LQQ/frontend   → Vercel  (PWA 앱)
├─ backend/    ← marinEar-LQQ/backend    → Render  (인식 엔진 + 중계 서버 server/index.ts)
├─ scripts/      공공데이터 가져오기 스크립트
├─ supabase/     Supabase 키 안내 (지금 앱은 Supabase 를 쓰지 않음)
└─ render.yaml   이 레포로 Render 를 연결할 때 쓰는 설정 (rootDir: backend)
```

## 지금 실제 배포는 어디서 나가나

| 서비스 | 주소 | 연결된 레포 |
|---|---|---|
| Vercel | `ddd-6e1f/marinear` 프로젝트 | `marinEar-LQQ/frontend` |
| Render | https://marinear-relay.onrender.com | `marinEar-LQQ/backend` |

이 모노레포로 배포를 옮기려면:
- **Vercel**: 프로젝트 Settings → Git 에서 이 레포를 연결하고 **Root Directory 를 `frontend`** 로.
  환경변수 `VITE_PROXY_URL=https://marinear-relay.onrender.com` (Production).
- **Render**: New → Blueprint → 이 레포. 루트의 `render.yaml` 이 `backend/` 를 빌드합니다.
  키(`GEMINI_API_KEY`, `GEMINI_API_KEY_2`, `NVIDIA_API_KEY`, `ALLOWED_ORIGINS`)는 대시보드에서만 입력.

## 팀 레포 변경 가져오기

```powershell
git subtree pull --prefix=frontend https://github.com/marinEar-LQQ/frontend.git main
```
```powershell
git subtree pull --prefix=backend https://github.com/marinEar-LQQ/backend.git main
```

## 알아둘 것
- frontend 는 엔진을 `marinear-engine`(`github:marinEar-LQQ/backend`)으로 GitHub 에서 받습니다.
  이 레포의 `backend/` 폴더를 직접 쓰지 않으니, 엔진을 바꾸면 backend 레포에도 올려야 합니다.
- COOP/COEP 헤더는 `frontend/vercel.json`, `frontend/vite.config.ts` 에 있습니다 (멀티스레드 WASM 용).
- API 키는 `backend/.env`(로컬)와 Render 대시보드에만. git 에 올리지 않습니다.
- Render free 플랜은 15분 동안 요청이 없으면 잠들고, 깨어나는 데 최대 1분 걸립니다.
  시연 직전에 `/api/health` 를 한 번 열어 두세요.

## 로컬 실행
```powershell
npm --prefix backend ci; npm --prefix backend run server
```
```powershell
npm --prefix frontend ci; npm --prefix frontend run dev
```
