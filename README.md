# marinEar

**놓친 한 마디를 다시 듣게.** 선박 VHF 무전 교신 보조 앱 (INNOHACK 2026 · 부산)

배는 지금도 무전으로 관제의 지시를 받습니다. 그런데 무전은 지직거리고, 한 번 놓치면 다시 들을 수 없습니다.
marinEar 는 조타실 휴대폰·태블릿에서 무전을 같이 듣고, 들어온 지시가 **내 작업 기록과 다르면 "다시 확인하세요"** 라고 알려 주는 PWA 입니다.
무전기는 그대로 두고, 새 장비 없이 휴대폰 하나로 씁니다.

- 앱: https://marinear.vercel.app
- 중계 서버 상태: https://marinear-relay.onrender.com/api/health

## 왜 필요한가

부산항 VTS 관제사 21명 전원을 대상으로 한 설문에서, 준해양사고의 주요 원인 1위는
**관제채널 미청취 (15건, 56 %)** 였습니다.
— 하종민 외 (2020), 한국해양환경·안전학회지 26(6), p. 618

## 무엇을 하나

| 기능 | 설명 |
|---|---|
| 교신 인식 | 들어온 무전을 글자로 바꾸고 선박명·터미널·선석·침로·속력 같은 핵심 값을 뽑습니다 |
| 기록과 비교 | 내 작업 기록(예: PNIT 2번 선석)과 무전(예: HPNT 2번 선석)이 다르면 **장소 차이 · 다시 확인** 경고 |
| 원음 / 완화음 교차 확인 | 잡음을 줄인 소리와 원음을 따로 인식해, 둘이 다르면 "확인 필요"로 표시합니다 |
| 번역 | 외국인 선원을 위해 영어·인도네시아어·베트남어로 번역합니다 |
| 작업 일지 | 교신·확인·메모를 시간순으로 남기고 JSON 으로 내보냅니다 |

### 분석 모드

| 모드 | 음성인식 · 번역 | 음성 전송 |
|---|---|---|
| **온라인** (기본) | 중계 서버를 거쳐 Gemini(인식) · NVIDIA Nemotron(번역) | 외부 서비스로 전송 (첫 분석 전 동의) |
| 오프라인 | 기기 안의 Whisper-small · Opus-MT (첫 설치 약 565 MB) | 기기 밖으로 나가지 않음 |
| 시연(Mock) | 고정 시연 데이터 | 없음 |

## 저장소 구조

팀 레포 두 개를 이력까지 포함해 합친 모노레포입니다 (`git subtree`).

```
marinear/
├─ frontend/   PWA 앱 (React + Vite)            ← marinEar-LQQ/frontend · Vercel
├─ backend/    분석 엔진 + 중계 서버(server/)    ← marinEar-LQQ/backend  · Render
├─ scripts/    공공데이터(선박 제원 등) → 정적 JSON 만드는 스크립트
├─ supabase/   Supabase 키 안내 (지금 앱은 사용하지 않음)
└─ render.yaml 이 레포로 Render 를 연결할 때 쓰는 설정
```

```
휴대폰/태블릿 (PWA)
  └─ Web Worker 안의 엔진 (backend 패키지 marinear-engine)
       ├─ 발화 자르기 · 잡음 완화 · 값 추출 · 기록과 비교 · 일지 (기기 안)
       └─ 온라인 모드: 중계 서버 ──▶ Gemini (인식) / NVIDIA (번역)
                      (API 키는 서버에만 있음)
```

## 로컬에서 실행

Node 24 기준입니다.

```powershell
# 1) 중계 서버 — backend\.env 에 GEMINI_API_KEY, NVIDIA_API_KEY 를 먼저 넣습니다 (git 에 안 올라감)
npm --prefix backend ci
npm --prefix backend run server      # http://localhost:8787
```

```powershell
# 2) 앱
npm --prefix frontend ci
npm --prefix frontend run dev        # http://localhost:5173
```

키 없이 화면만 볼 때는 시연 모드로 켭니다.

```powershell
$env:VITE_ENGINE='mock'; npm --prefix frontend run dev
```

## 배포

| 서비스 | 대상 | 설정 |
|---|---|---|
| Vercel | `frontend/` | `frontend/vercel.json` (COOP/COEP 헤더, SPA rewrite) · 환경변수 `VITE_PROXY_URL` |
| Render | `backend/` 중계 서버 | `render.yaml` · 키는 대시보드에서만 입력 |

자세한 순서와 팀 레포 변경을 가져오는 방법은 [README.deploy.md](README.deploy.md) 를 보세요.
Render free 플랜은 15분 동안 요청이 없으면 잠들어서, 시연 직전에 `/api/health` 를 한 번 열어 깨워 두세요.

## 더 보기

- 앱 상세: [frontend/README.md](frontend/README.md) · 화면 시안 [frontend/design/](frontend/design/)
- 엔진 · 중계 서버 상세: [backend/README.md](backend/README.md) · 인식 정확도 기록 [backend/docs/accuracy-log.md](backend/docs/accuracy-log.md)

## 사용 모델 · 라이선스

| 역할 | 모델 | 라이선스 |
|---|---|---|
| 온라인 인식 | Google Gemini (중계 서버 경유) | API 이용약관 |
| 온라인 번역 | NVIDIA Nemotron (중계 서버 경유) | API 이용약관 |
| 오프라인 인식 | onnx-community/whisper-small | MIT / Apache-2.0 |
| 오프라인 번역 | Xenova/opus-mt-ko-en, en-id, en-vi | CC-BY-4.0 (Helsinki-NLP) |
| 잡음 완화 | RNNoise (@shiguredo/rnnoise-wasm) | Apache-2.0 / BSD-3 |

## 팀

marinEar-LQQ · INNOHACK 2026
