"""marinEar server — 배포 배관용 빈 껍데기.

Render 배포·환경변수·Supabase 연결이 되는지만 확인한다. 실제 API(전사 등)는
팀 코드로 이 자리에 추가한다.
"""

import os

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

SUPABASE_URL = os.environ.get("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
ORIGINS = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()]

app = FastAPI(title="marinEar server", version="0.0.1")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def _supabase_reachable() -> bool:
    if not (SUPABASE_URL and SUPABASE_KEY):
        return False
    try:
        async with httpx.AsyncClient(timeout=5.0) as c:
            r = await c.get(f"{SUPABASE_URL}/auth/v1/health", headers={"apikey": SUPABASE_KEY})
        return r.status_code == 200
    except httpx.HTTPError:
        return False


@app.get("/health")
async def health() -> dict:
    return {
        "status": "ok",
        "service": "marinEar-server",
        "supabase": await _supabase_reachable(),
        "dataGoKrKey": bool(os.environ.get("DATA_GO_KR_SERVICE_KEY")),
    }
