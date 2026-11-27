# scripts — 공공데이터 → 정적 JSON (로컬 전용)

선박제원처럼 거의 변하지 않는 **참조 데이터**를 미리 받아 **JSON 파일로** 만들어
프론트에 번들하는 도구입니다. PWA는 그 JSON을 읽고 서비스워커가 캐시해 오프라인에서도
바로 읽습니다. (교신 기록 같은 **동적 데이터**는 서버→Supabase 로 저장합니다.)
data.go.kr 키는 이 스크립트(로컬)에서만 쓰입니다.

## 실행 (로컬)

```powershell
cd scripts
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env   # 값 채우기 (커밋 금지)
python import_public_data.py --max-pages 3 --out ../frontend/public/data/vessels.json
```

생성된 `frontend/public/data/vessels.json` 은 다음 배포 때 같이 올라가고,
`/data/vessels.json` 으로 브라우저에서 바로 읽힙니다.

## 주의
- **작게 유지하세요.** 전국 전체를 넣으면 앱이 무거워집니다. 부산·진해 권역 등으로
  필터링하세요.
- data.go.kr은 API마다 파라미터명·응답 구조가 달라서, `import_public_data.py`의
  `# TODO` 부분(items 경로, 필드 매핑)을 활용신청한 실제 API 문서에 맞게 수정해야 합니다.
- 이 스크립트는 **배포되지 않습니다**(로컬 1회성). 실제 개발 코드에 적재 로직이
  따로 있으면 그걸 쓰고, 이건 시작점/참고용입니다.
