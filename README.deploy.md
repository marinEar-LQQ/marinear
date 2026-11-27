# marinEar — 배포 가이드 (Vercel 단독 · 서버/DB 없음)

이 저장소는 **배포 배관(plumbing) 스캐폴드**입니다. 상시 서버도 DB도 없이
**Vercel** 에 PWA 하나만 올리는 구성입니다. 핵심 분석은 브라우저 엔진이 직접 하고,
데이터는 정적 JSON과 브라우저 저장소(Cache Storage / IndexedDB)로 처리합니다.
실제 marinEar 기능·엔진은 별도 개발 코드로 `frontend/src/*` 를 교체하면 됩니다.

```
INNOHACK2026/
├─ frontend/        React + Vite PWA  → Vercel (유일한 배포 대상)
│  └─ public/data/  정적 참조데이터 JSON (터미널 카탈로그 등, 서비스워커가 캐시)
├─ scripts/         data.go.kr → JSON 생성 (로컬 1회성, 배포 안 함)
└─ *.pdf            기술설명서 v1.0
```

## 왜 서버도 DB도 없나 (설명서 + 엔진 현황 기반)

marinEar는 **오프라인 우선 PWA**이고, 엔진(VAD·RNNoise·Whisper·번역·이중 인식)은
이미 **브라우저 Web Worker에서 로컬 실행**됩니다. 따라서:

| 필요 | 처리 방식 |
|---|---|
| 분석/추론 | 브라우저 엔진(ONNX Runtime Web / Transformers.js) |
| 모델 파일 | Hugging Face Hub(또는 정적 호스팅)에서 받아 **Cache Storage** 캐시 |
| 장소 카탈로그·선박제원 | **정적 JSON**(`public/data/`)으로 번들 → 서비스워커 캐시 |
| 작업·원음·일지 | 브라우저 **IndexedDB**(로컬) |

> 공유/동기화가 필요 없고 오프라인이 기준이라 DB가 필요 없습니다. 데이터 갱신은
> JSON 교체 후 재배포로 처리합니다. 큰 데이터는 넣지 말고 권역 필터링으로 작게 유지하세요.

---

## 0. 로컬 확인 (선택)

```powershell
cd frontend
npm install
npm run dev        # http://localhost:5173
```

상태 페이지에서 Vercel=실행중, "정적 참조데이터 로드"=OK 를 확인하세요.

---

## 1. GitHub

이미 `marinEar-LQQ/marinear` (main)에 올라가 있습니다. 푸시하면 Vercel이 자동 재배포합니다.

---

## 2. Vercel 배포

1. https://vercel.com → **Add New → Project** → `marinEar-LQQ/marinear` import
   - private 레포라 GitHub 조직(`marinEar-LQQ`) 접근 승인이 한 번 필요할 수 있습니다.
2. **Root Directory = `frontend`** 로 지정 ⚠️ (모노레포라 필수)
   - Framework: Vite 자동 인식, Build `npm run build`, Output `dist`.
3. **환경변수: 없음.** (DB·서버가 없으므로 입력할 키가 없습니다)
4. **Deploy** → 접속 시 "marinEar · 배포 상태" 페이지가 뜨면 성공.
   - Vercel 배지 = 실행중, 정적 데이터 배지 = OK(터미널 N개 로드)

---

## 3. (선택) 공공데이터 → JSON 번들 — `scripts/`

선박제원을 미리 JSON으로 만들어 `frontend/public/data/vessels.json` 에 넣으면
브라우저가 서버 없이 읽습니다. `scripts/README.md` 참고. 로컬에서만 실행합니다.

---

## 비밀/키 메모

- 프론트에는 **넣을 비밀 키가 없습니다.**
- data.go.kr 키는 **로컬 `scripts/.env`** 에서만 사용(브라우저·깃 금지, `.gitignore` 차단됨).
- 팀원과 공유가 필요해지면 그때 Supabase 등 공유 저장소를 선택적으로 추가하면 됩니다.
