"""
공공데이터(data.go.kr) → 정적 JSON 생성 스크립트 (로컬 1회성).

목적: 거의 변하지 않는 선박제원 공공데이터(참조 데이터)를 미리 받아 **JSON 파일**로
만들어 프론트(`frontend/public/data/vessels.json`)에 번들합니다. PWA가 그 JSON을
읽고 서비스워커가 캐시해 오프라인에서도 바로 읽습니다. (교신 기록 등 동적 데이터는
서버→Supabase 로 저장합니다.) data.go.kr 키는 이 스크립트(로컬)에서만 쓰고
브라우저에 노출되지 않습니다.

실행(로컬 전용):
    cd scripts
    python -m venv .venv
    .venv\\Scripts\\Activate.ps1      # (Windows PowerShell)
    pip install -r requirements.txt
    copy .env.example .env            # 값 채우기 (커밋 금지)
    python import_public_data.py --max-pages 3 --out ../frontend/public/data/vessels.json

주의: 전국 전체를 넣으면 앱이 무거워집니다. 부산·진해 권역 등으로 필터링해
작게 유지하세요. data.go.kr은 API마다 파라미터명·응답 구조가 달라서 아래 TODO를
활용신청한 실제 API 문서에 맞게 수정해야 합니다.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

import httpx
from dotenv import load_dotenv

load_dotenv()

DATA_KEY = os.environ.get("DATA_GO_KR_SERVICE_KEY", "")
VESSEL_BASE = os.environ.get("DATA_GO_KR_VESSEL_BASE", "")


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
            "type=json 지원 여부를 확인하세요.\n" + resp.text[:500]
        )

    data = resp.json()

    # TODO: 실제 API 응답 구조에 맞게 경로 수정.
    # 흔한 형태: data["response"]["body"]["items"]["item"] = [ {...}, ... ]
    try:
        items = data["response"]["body"]["items"]["item"]
    except (KeyError, TypeError):
        print("[경고] 예상 경로에서 items를 못 찾음. 원본 일부:", str(data)[:400])
        return []

    if isinstance(items, dict):
        items = [items]

    rows_out: list[dict] = []
    for it in items:
        # TODO: 좌측 키를 실제 API 필드명에 매핑.
        rows_out.append(
            {
                "vesselId": str(it.get("shipId") or it.get("mmsi") or it.get("callSign") or ""),
                "name": it.get("shipNm") or it.get("name"),
                "callSign": it.get("callSign"),
                "imo": it.get("imoNo"),
                "mmsi": it.get("mmsi"),
                "flag": it.get("flag") or it.get("natl"),
                "shipType": it.get("shipKnd") or it.get("shipType"),
                "grossTonnage": it.get("grsTon") or it.get("gt"),
                "homePort": it.get("rgsPort") or it.get("homePort"),
            }
        )
    return [r for r in rows_out if r["vesselId"]]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--rows", type=int, default=100, help="페이지당 행수")
    ap.add_argument("--max-pages", type=int, default=3, help="가져올 최대 페이지")
    ap.add_argument(
        "--out",
        default="../frontend/public/data/vessels.json",
        help="출력 JSON 경로",
    )
    args = ap.parse_args()

    require("DATA_GO_KR_SERVICE_KEY", DATA_KEY)
    require("DATA_GO_KR_VESSEL_BASE", VESSEL_BASE)

    collected: list[dict] = []
    with httpx.Client() as client:
        for page in range(1, args.max_pages + 1):
            batch = fetch_page(client, page, args.rows)
            if not batch:
                print(f"page {page}: 0건 — 중단")
                break
            collected.extend(batch)
            print(f"page {page}: {len(batch)}건 (누적 {len(collected)})")

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(
        json.dumps(
            {"source": "data.go.kr", "count": len(collected), "vessels": collected},
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"완료: {len(collected)}건 → {out}")


if __name__ == "__main__":
    main()
