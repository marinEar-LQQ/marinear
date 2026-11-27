# marinEar — 배포 체크리스트 (Vercel + Render + Supabase)

이 레포는 **배포 배관만** 들어 있습니다. 앱 코드는 팀 레포(frontend·backend)에서 만들고,
나중에 아래 자리에 넣으면 그대로 배포됩니다.

```
INNOHACK2026/
├─ frontend/   → Vercel    (지금은 연결 점검 페이지. 팀 frontend 로 교체)
├─ server/     → Render    (지금은 /health 만 있는 빈 서버. 팀 서버 코드로 교체)
├─ supabase/   → Supabase  (키 준비 안내만. 테이블은 팀이 정함)
└─ render.yaml   Render 설정 파일
```

배포가 끝나면 Vercel 주소를 열었을 때 **배지 3개가 모두 OK** 여야 합니다.

---

## 순서

### ① GitHub에 올리기
이 레포(`marinEar-LQQ/marinear`)를 push. Render·Vercel 모두 GitHub에서 코드를 가져갑니다.

### ② Supabase — 키 3개 복사
[supabase/README.md](supabase/README.md) 참고. 프로젝트 **INNOHACK-Marinear** →
Project Settings → API Keys:
- Project URL
- Publishable 키 → Vercel 용
- Secret 키 → Render 용 (**비밀**)

### ③ Render — 서버 배포
1. https://dashboard.render.com → **New → Blueprint** → `marinear` 레포 선택
2. `render.yaml` 을 읽어 `marinear-server` 가 만들어짐 (free 플랜, 싱가포르)
3. 환경변수 입력:

| 키 | 값 |
|---|---|
| `ALLOWED_ORIGINS` | 일단 `http://localhost:5173` (④ 끝나고 Vercel 주소 추가) |
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Secret 키 |
| `DATA_GO_KR_SERVICE_KEY` | data.go.kr Decoding 키 |

4. 확인: `https://marinear-server.onrender.com/health` →
   `"supabase": true, "dataGoKrKey": true` 이면 성공

### ④ Vercel — 프론트 배포
1. https://vercel.com/new → `marinear` 레포 Import
2. **Root Directory: `frontend`** (Framework는 Vite로 자동 인식)
3. 환경변수:

| 키 | 값 |
|---|---|
| `VITE_API_BASE_URL` | `https://marinear-server.onrender.com` (③에서 나온 주소) |
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase Publishable 키 |

4. Deploy → 나온 주소(예: `https://marinear.vercel.app`) 복사

### ⑤ 마무리
1. Render `ALLOWED_ORIGINS` 에 Vercel 주소 추가 → `https://marinear.vercel.app,http://localhost:5173`
2. Render가 자동 재배포되면 Vercel 주소를 열어 배지 3개 OK 확인

---

## 미리 넣어둔 것
- **COOP/COEP 헤더**: `frontend/vercel.json`, `frontend/vite.config.ts` 에 들어 있음.
  팀 엔진의 멀티스레드 WASM에 필요합니다(없으면 인식 ~2배 느림). 팀 frontend 로 교체할 때
  이 두 파일의 헤더 설정은 꼭 옮기세요.
- **비밀값 분리**: Secret 키·data.go.kr 키는 Render 에만. `VITE_` 로 시작하는 값은 브라우저에
  그대로 노출되므로 공개 가능한 값만 넣습니다. `.env` 파일은 git 에 안 올라갑니다.

## 팀 코드 넣을 때

**frontend** (`marinEar-LQQ/frontend` → `frontend/`)
- `frontend/` 안의 내용을 팀 레포 내용으로 통째로 바꿉니다. **`vercel.json` 만 남기세요**
  (COOP/COEP 헤더 + SPA rewrite). 팀 `vite.config.ts` 에는 dev·preview 헤더가 이미 있습니다.
- 팀 앱은 `marinear-engine`(`github:marinEar-LQQ/backend`)을 GitHub 에서 받아 설치합니다.
  backend 레포가 public 이라 Vercel 빌드에서도 그대로 받아집니다. private 으로 바꾸면 빌드가 깨집니다.
- Service Worker 는 팀 앱이 직접 만듭니다(`dist/sw.js`). Vercel 은 실제 파일을 rewrite 보다 먼저
  주므로 `sw.js`·`.wasm` 은 index.html 로 바뀌지 않습니다.
- 지금 팀 앱은 Render·Supabase 를 쓰지 않습니다(엔진이 브라우저 안에서 돔). 쓰게 되면 위의
  `VITE_API_BASE_URL`, `VITE_SUPABASE_*` 값을 읽으면 됩니다.
- 배포 후 확인: 개발자도구 Network 에서 응답 헤더에 COOP/COEP 가 있고, Console 에
  `crossOriginIsolated` 를 입력했을 때 `true`.

**server** (`server/`)
- `server/` 를 팀 서버 코드로 바꾸고, Render 헬스체크용 `GET /health` 는 남겨 두세요.

## 알아둘 것
- **Render free 플랜은 15분 동안 요청이 없으면 잠듭니다.** 다시 깨어나는 데 최대 1분 걸려서
  시연 직전에 한 번 열어두세요.
- **서버에서 음성인식 모델을 돌리게 되면 free 플랜으로는 부족합니다** (큰 모델은 메모리 2GB 이상).
  그때 `render.yaml` 의 `plan` 을 `standard` 또는 `pro` 로 바꾸세요. Render 에는 GPU 가 없습니다.
- 팀 서버 코드가 Python 이 아니면(예: Node) `render.yaml` 의 `runtime`, `buildCommand`,
  `startCommand` 를 바꿔야 합니다.

## 로컬에서 미리 돌려보기
```powershell
cd server
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```
```powershell
cd frontend
Copy-Item .env.example .env.local    # VITE_API_BASE_URL=http://localhost:8000 로 수정
npm install
npm run dev
```
