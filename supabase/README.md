# Supabase 설정 (marinEar)

테이블은 팀 코드에서 정합니다. 여기서는 **프로젝트와 키만** 준비합니다.

1. 기존 프로젝트 **INNOHACK-Marinear** 사용 (새로 만들면 Region: Northeast Asia (Seoul))
2. **Project Settings → API Keys** 에서 복사:

| 값 | 넣는 곳 | 공개 여부 |
|---|---|---|
| Project URL | Vercel `VITE_SUPABASE_URL`, Render `SUPABASE_URL` | 공개 가능 |
| Publishable 키 (legacy: anon) | Vercel `VITE_SUPABASE_ANON_KEY` | 공개 가능 (RLS로 보호) |
| Secret 키 (legacy: service_role) | Render `SUPABASE_SERVICE_ROLE_KEY` | **비밀. 프론트 금지** |

3. 테이블을 만들 때는 **RLS를 꼭 켜세요.** Publishable 키는 브라우저에 그대로
   노출되므로, RLS가 꺼진 테이블은 누구나 읽고 쓸 수 있습니다.
