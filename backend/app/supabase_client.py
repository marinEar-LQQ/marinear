from functools import lru_cache

from supabase import Client, create_client

from .config import get_settings


@lru_cache
def get_supabase() -> Client | None:
    """Server-side Supabase client (service role). None when not configured."""
    s = get_settings()
    if not s.has_supabase:
        return None
    return create_client(s.supabase_url, s.supabase_service_role_key)
