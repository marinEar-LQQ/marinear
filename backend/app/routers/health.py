from fastapi import APIRouter

from ..config import get_settings

router = APIRouter()


@router.get("/health")
def health() -> dict:
    """Liveness + config visibility for the deployment status page."""
    s = get_settings()
    return {
        "status": "ok",
        "service": "marinEar-backend",
        "supabase": s.has_supabase,
        "dataGoKr": s.has_data_go_kr,
    }
