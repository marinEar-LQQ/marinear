-- ============================================================================
-- marinEar — Supabase schema (SHARED REFERENCE DATA ONLY)
-- ----------------------------------------------------------------------------
-- 설계 원칙 (기술설명서 v1.0):
--   * 원음/완화음, 작업 일지, 발화·분석·검토 기록은 브라우저 로컬(IndexedDB)에
--     보관하고 외부 서버에 업로드하지 않는다. → 여기에는 넣지 않는다.
--   * Supabase는 "공유 참조데이터"만 담는다: 부산항 장소 카탈로그, 선박제원
--     마스터(공공데이터), 모델/카탈로그 매니페스트.
--   * 참조 테이블은 anon(공개) 읽기 허용 + RLS. 쓰기는 service_role(백엔드)만.
-- Supabase 대시보드 > SQL Editor 에 붙여넣어 실행하세요.
-- ============================================================================

-- ---------- 부산항 장소 카탈로그 ----------
create table if not exists public.terminals (
  terminal_id      text primary key,          -- 예: PNIT, HPNT
  official_name    text not null,
  aliases          text[] not null default '{}',
  port             text,                       -- 예: 부산항 신항
  display_name     text,
  source_url       text,
  verified_at      date,
  catalog_version  text not null default 'demo-catalog-v1',
  created_at       timestamptz not null default now()
);

create table if not exists public.berths (
  berth_id     text not null,                  -- 예: T3
  terminal_id  text not null references public.terminals(terminal_id) on delete cascade,
  display_name text,
  primary key (terminal_id, berth_id)
);

-- ---------- 선박제원 마스터 (공공데이터 적재) ----------
create table if not exists public.vessels (
  vessel_id      text primary key,             -- 선박번호 등 안정적 키
  name           text,
  call_sign      text,
  imo            text,
  mmsi           text,
  flag           text,
  ship_type      text,
  gross_tonnage  numeric,
  home_port      text,
  source         text default 'data.go.kr',
  updated_at     timestamptz not null default now()
);
create index if not exists idx_vessels_name on public.vessels (name);
create index if not exists idx_vessels_call_sign on public.vessels (call_sign);

-- ---------- 매니페스트 ----------
create table if not exists public.catalog_manifests (
  catalog_version text primary key,
  source_refs     jsonb not null default '[]'::jsonb,
  verified_at     date,
  note            text,
  created_at      timestamptz not null default now()
);

create table if not exists public.model_manifests (
  model_id        text primary key,
  version         text not null,
  sha256          text,
  bytes           bigint,
  role            text,                         -- asr | enhance | translate | other
  input_spec      jsonb not null default '{}'::jsonb,
  languages       text[] not null default '{}',
  license         text,
  runtime_version text,
  created_at      timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security: 참조 테이블은 공개 읽기 전용. 쓰기는 service_role 전용.
-- (service_role 키는 RLS를 우회하므로 별도 insert 정책이 필요 없습니다.)
-- ============================================================================
alter table public.terminals        enable row level security;
alter table public.berths           enable row level security;
alter table public.vessels          enable row level security;
alter table public.catalog_manifests enable row level security;
alter table public.model_manifests  enable row level security;

do $$
declare t text;
begin
  foreach t in array array[
    'terminals','berths','vessels','catalog_manifests','model_manifests'
  ] loop
    execute format(
      'drop policy if exists "public read %1$s" on public.%1$I;', t);
    execute format(
      'create policy "public read %1$s" on public.%1$I for select to anon, authenticated using (true);', t);
  end loop;
end $$;
