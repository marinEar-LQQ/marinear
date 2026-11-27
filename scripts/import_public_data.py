"""
공공데이터(data.go.kr) → Supabase 1회성 적재 스크립트.

목적: 선박제원 등 거의 변하지 않는 공공데이터를 미리 Supabase `vessels` 테이블에
적재해 두면, 브라우저 PWA가 상시 백엔드(Render 등) 없이 Supabase만 읽어서
오프라인/로컬로 동작할 수 있습니다. data.go.kr 키는 이 스크립트(로컬)에서만
쓰고 Supabase Secret 키로 적재하므로 브라우저에 비밀이 노출되지 않습니다.

실행(로컬 전용):
    cd scripts
    python -m venv .venv
    .venv\\Scripts\\Activate.ps1      # (Windows PowerShell)
    pip install -r requirements.txt
    copy .env.example .env            # 값 채우기 (커밋 금지)
    python import_public_data.py --max-pages 3

사전 준비: Supabase SQL Editor에서 ../supabase/schema.sql 을 실행해
`vessels` 테이블이 존재해야 합니다.

주의: data.go.kr은 API마다 파라미터명(serviceKey/ServiceKey, numOfRows, pageNo…)과
응답 구조(JSON/XML, 필드명)가 다릅니다. 아래 TODO 부분을 활용신청한 실제 API
문서에 맞게 수정하세요.
"""

from __future__ import annotations

import argparse
import os
import sys

import httpx
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

DATA_KEY = os.environ.get("DATA_GO_KR_SERVICE_KEY", "")
VESSEL_BASE = os.environ.get("DATA_GO_KR_VESSEL_BASE", "")
SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_SECRET = os.environ.get("SUPABASE_SECRET_KEY", "")


def require(name: str, value: str) -> str:
    if not value:
        sys.exit(f"[중단] 환경변수 {name} 가 비어 있습니다. scripts/.env 를 확인하세요.")
    return value


def fetch_page(client: httpx.Client, page: int, rows: int) -> list[dict]:
    """data.go.kr 한 페이지를 가져와 vessel dict 리스트로 반환."""
    params = {
        "serviceKey": DATA_KEY,  # Decoding 키 권장 (httpx가 자동 인코딩)
        "pageNo": page,
        "numOfRows": rows,
        "type": "json",
    }
    resp = client.get(VESSEL_BASE, params=params, timeout=15.0)
    resp.raise_for_status()

    if "json" not in resp.headers.get("content-type", ""):
        sys.exit(
            "[중단] 응답이 JSON이 아닙니다. API가 XML만 주면 파서를 추가하거나 "
            "요청 파라미터에 type=json 지원 여부를 확인하세요.\n"
            + resp.text[:500]
        )

    data = resp.json()

    # TODO: 실제 API 응답 구조에 맞게 아래 경로를 수정하세요.
    # 흔한 형태: data["response"]["body"]["items"]["item"] = [ {...}, ... ]
    try:
        items = data["response"]["body"]["items"]["item"]
    except (KeyError, TypeError):
        print("[경고] 예상 경로에서 items를 못 찾음. 원본 일부:", str(data)[:400])
        return []

    if isinstance(items, dict):  # 단일 결과는 dict로 올 수 있음
        items = [items]

    rows_out: list[dict] = []
    for it in items:
        # TODO: 좌측 컬럼명을 실제 API 필드명에 매핑하세요.
        rows_out.append(
            {
                "vessel_id": str(it.get("shipId") or it.get("mmsi") or it.get("callSign") or ""),
                "name": it.get("shipNm") or it.get("name"),
                "call_sign": it.get("callSign"),
                "imo": it.get("imoNo"),
                "mmsi": it.get("mmsi"),
                "flag": it.get("flag") or it.get("natl"),
                "ship_type": it.get("shipKnd") or it.get("shipType"),
                "gross_tonnage": it.get("grsTon") or it.get("gt"),
                "home_port": it.get("rgsPort") or it.get("homePort"),
                "source": "data.go.kr",
            }
        )
    # vessel_id 비어 있는 행은 제외 (PK)
    return [r for r in rows_out if r["vessel_id"]]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--rows", type=int, default=100, help="페이지당 행수")
    ap.add_argument("--max-pages", type=int, default=3, help="가져올 최대 페이지")
    args = ap.parse_args()

    require("DATA_GO_KR_SERVICE_KEY", DATA_KEY)
    require("DATA_GO_KR_VESSEL_BASE", VESSEL_BASE)
    require("SUPABASE_URL", SUPABASE_URL)
    require("SUPABASE_SECRET_KEY", SUPABASE_SECRET)

    sb = create_client(SUPABASE_URL, SUPABASE_SECRET)

    total = 0
    with httpx.Client() as client:
        for page in range(1, args.max_pages + 1):
            batch = fetch_page(client, page, args.rows)
            if not batch:
                print(f"page {page}: 0건 — 중단")
                break
            # upsert: vessel_id 기준 중복은 갱신
            sb.table("vessels").upsert(batch, on_conflict="vessel_id").execute()
            total += len(batch)
            print(f"page {page}: {len(batch)}건 적재 (누적 {total})")

    print(f"완료: 총 {total}건 Supabase vessels 테이블에 적재")


if __name__ == "__main__":
    main()
