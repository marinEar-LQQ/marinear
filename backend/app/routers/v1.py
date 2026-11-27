from fastapi import APIRouter

from ..supabase_client import get_supabase

# OPTIONAL dev-verification endpoints (통합/백엔드 설명서 §05).
# These are the "선택적 PC 검증 서버" mappings. The browser's primary path does
# NOT use this HTTP server; raw audio is NOT uploaded here by default. These
# stubs exist so the contract is reachable for development/testing.

router = APIRouter(prefix="/v1", tags=["v1"])


@router.get("/catalog/terminals")
def terminals() -> dict:
    """부산항 장소 카탈로그 (Supabase 공유 참조데이터)."""
    sb = get_supabase()
    if sb is None:
        return {"configured": False, "items": []}
    res = sb.table("terminals").select("*").execute()
    return {"configured": True, "items": res.data}


@router.get("/catalog/manifest")
def catalog_manifest() -> dict:
    sb = get_supabase()
    if sb is None:
        return {"configured": False, "items": []}
    res = sb.table("catalog_manifests").select("*").order("verified_at", desc=True).execute()
    return {"configured": True, "items": res.data}


@router.get("/models/manifest")
def model_manifest() -> dict:
    """ModelManifest (브라우저 엔진이 loadAssets에 사용)."""
    sb = get_supabase()
    if sb is None:
        return {"configured": False, "items": []}
    res = sb.table("model_manifests").select("*").execute()
    return {"configured": True, "items": res.data}


# NOTE: POST /v1/tasks, /v1/sessions, /v1/sessions/{id}/files,
# /v1/utterances/{id}/reviews, GET /v1/tasks/{id}/log, GET /v1/audio/{id},
# WS /v1/sessions/{id}/events 는 설명서의 선택적 매핑입니다. 현장 제품 경로가
# 아니므로(원음 로컬 보존 원칙) 필요할 때만 개발용으로 추가하세요.
