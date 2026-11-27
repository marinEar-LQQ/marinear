import httpx
from fastapi import APIRouter, HTTPException, Query

from ..config import get_settings

# Proxy for data.go.kr (공공데이터포털) public-data APIs.
# WHY a proxy: the data.go.kr service key must NOT be hardcoded in the frontend
# bundle (handoff doc §8.2). The browser calls this endpoint; the backend adds
# the key and forwards the request. Keeps the key server-side only.

router = APIRouter(prefix="/v1/public-data", tags=["public-data"])


@router.get("/vessels")
async def vessels(
    name: str = Query("", description="선박명 (부분 일치 등 운영 API 규격에 맞춰 전달)"),
    page: int = Query(1, ge=1),
    rows: int = Query(10, ge=1, le=100),
) -> dict:
    """
    선박제원정보 조회 프록시 (예시).

    실제 operation URL은 활용신청한 API에 맞게 DATA_GO_KR_VESSEL_BASE로 주입하세요.
    data.go.kr 응답은 API마다 파라미터명이 다르므로(serviceKey/ServiceKey,
    numOfRows/pageNo 등) 적용한 API 문서에 맞춰 params를 조정해야 합니다.
    """
    s = get_settings()
    if not s.has_data_go_kr:
        raise HTTPException(status_code=503, detail="DATA_GO_KR_SERVICE_KEY 미설정")
    if not s.data_go_kr_vessel_base:
        raise HTTPException(status_code=503, detail="DATA_GO_KR_VESSEL_BASE 미설정")

    params = {
        # data.go.kr는 Decoding 키를 쓰면 httpx가 자동 인코딩합니다.
        "serviceKey": s.data_go_kr_service_key,
        "pageNo": page,
        "numOfRows": rows,
        "type": "json",
    }
    if name:
        params["shipNm"] = name  # 실제 파라미터명은 API 규격에 맞게 교체

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(s.data_go_kr_vessel_base, params=params)
        resp.raise_for_status()
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"upstream error: {e}") from e

    ctype = resp.headers.get("content-type", "")
    if "json" in ctype:
        return {"source": "data.go.kr", "data": resp.json()}
    # 일부 API는 XML만 반환 — 원문 텍스트로 전달하고 프론트/엔진에서 파싱
    return {"source": "data.go.kr", "contentType": ctype, "raw": resp.text}
