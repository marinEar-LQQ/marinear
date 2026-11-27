# Supabase 설정 (marinEar)

Supabase는 **공유 참조데이터**만 담습니다: 부산항 장소 카탈로그, 선박제원 마스터,
모델/카탈로그 매니페스트. 원음·작업 일지 등 민감/대용량 기록은 설명서 원칙대로
브라우저 로컬(IndexedDB)에 유지합니다.

## 1. 프로젝트 만들기
1. https://supabase.com → **New project**
2. Region은 **Northeast Asia (Seoul)** 권장, DB 비밀번호 저장
3. 생성 후 **Settings → API** 에서 아래 3개를 확인:
   - **Project URL** → 프론트 `VITE_SUPABASE_URL`, 백엔드 `SUPABASE_URL`
   - **anon public key** → 프론트 `VITE_SUPABASE_ANON_KEY` (공개 가능)
   - **service_role key** → 백엔드 `SUPABASE_SERVICE_ROLE_KEY` (**비밀**, 프론트 금지)

## 2. 스키마 적용
**SQL Editor → New query** 에 `schema.sql` 전체를 붙여넣고 **Run**.
그다음 `seed.sql` 을 실행하면 시연용 PNIT/HPNT/T3 데이터가 들어갑니다.

## 3. 확인
- **Table Editor** 에서 `terminals`, `berths`, `catalog_manifests` 등이 보이면 성공
- 프론트 상태 페이지의 "Supabase" 배지가 **OK**가 되면 anon 읽기 + RLS 정상

## RLS 요약
참조 테이블은 `anon`/`authenticated` 에게 **읽기(select)만** 허용합니다.
쓰기는 `service_role`(백엔드)만 가능하며, service_role 키는 RLS를 우회하므로
별도 insert 정책이 필요 없습니다.
