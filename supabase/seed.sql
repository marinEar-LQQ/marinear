-- ============================================================================
-- marinEar — 최소 시드 데이터 (시연/배관 확인용)
-- ----------------------------------------------------------------------------
-- 주의: PNIT/HPNT/T3 는 설명서상 "시연 fixture"입니다. 실제 운영 카탈로그는
-- 터미널 공식 자료 + 현장 호칭을 대조해 확정해야 합니다(임의 보정 금지).
-- ============================================================================

insert into public.catalog_manifests (catalog_version, source_refs, verified_at, note)
values (
  'demo-catalog-v1',
  '[{"url": "https://example.org/busan-port-terminals", "verifiedAt": "2026-11-27"}]'::jsonb,
  '2026-11-27',
  '시연용 데모 카탈로그. 운영 배포 전 실제 출처로 교체 필요.'
)
on conflict (catalog_version) do nothing;

insert into public.terminals (terminal_id, official_name, aliases, port, display_name, verified_at, catalog_version)
values
  ('PNIT', 'Pusan Newport International Terminal', array['피엔아이티','부산신항국제터미널'], '부산항 신항', 'PNIT', '2026-11-27', 'demo-catalog-v1'),
  ('HPNT', 'Hanjin Pusan Newport Terminal',       array['에이치피엔티','한진부산신항'],     '부산항 신항', 'HPNT', '2026-11-27', 'demo-catalog-v1')
on conflict (terminal_id) do nothing;

insert into public.berths (berth_id, terminal_id, display_name)
values
  ('T3', 'PNIT', 'PNIT T3'),
  ('T3', 'HPNT', 'HPNT T3')
on conflict (terminal_id, berth_id) do nothing;
