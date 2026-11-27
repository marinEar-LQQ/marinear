from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routers import health, public_data, v1

settings = get_settings()

app = FastAPI(
    title="marinEar backend",
    version="0.1.0",
    description=(
        "선택적 보조 백엔드: data.go.kr 프록시 · 공유 카탈로그/매니페스트 조회 · "
        "개발 검증용 /v1. 핵심 분석은 브라우저 엔진에서 실행됩니다."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(public_data.router)
app.include_router(v1.router)


@app.get("/")
def root() -> dict:
    return {"service": "marinEar-backend", "docs": "/docs", "health": "/health"}
