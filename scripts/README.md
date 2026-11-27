# scripts — 공공데이터 1회성 적재 (로컬 전용)

상시 서버(Render 등) 없이 Vercel + Supabase로만 동작시키기 위해, 거의 변하지 않는
공공데이터를 **미리 Supabase에 적재**하는 도구입니다. 적재 후 브라우저 PWA는
Supabase만 읽으면 되고, data.go.kr 키는 브라우저에 노출되지 않습니다.

## 실행 (로컬)

```powershell
cd scripts
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env   # 값 채우기 (커밋 금지)
python import_public_data.py --max-pages 3
```

## 사전 준비
1. Supabase SQL Editor에서 `../supabase/schema.sql` 실행 → `vessels` 테이블 생성
   (이 적재 방식에서는 스키마가 필요합니다)
2. `.env` 에 data.go.kr 키 + Supabase **Secret** 키 입력

## 주의
- data.go.kr은 API마다 파라미터명·응답 구조가 달라서, `import_public_data.py`의
  `# TODO` 부분(items 경로, 필드 매핑)을 활용신청한 실제 API 문서에 맞게 수정해야 합니다.
- 이 스크립트는 **배포되지 않습니다**(로컬 1회성). 실제 개발 코드의 적재 로직이
  따로 있다면 그걸 쓰시고, 이건 시작점/참고용으로 보세요.
