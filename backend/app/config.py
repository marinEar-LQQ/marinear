from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Backend config. Values come from env vars (Render dashboard) or .env (local)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Comma-separated list of allowed CORS origins (the Vercel URL(s)).
    # Example: "https://marinear.vercel.app,http://localhost:5173"
    allowed_origins: str = "http://localhost:5173"

    # Supabase (server-side). Use the SERVICE ROLE key here, never ship it to the client.
    supabase_url: str = ""
    supabase_service_role_key: str = ""

    # data.go.kr (공공데이터포털) service key — the DECODING key.
    # Kept server-side only; never exposed to the browser.
    data_go_kr_service_key: str = ""

    # Base endpoints for the public-data APIs (can be overridden per env).
    # 해양수산부_선박제원정보 등. Set to the real operation URL you applied for.
    data_go_kr_vessel_base: str = ""

    @property
    def origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    @property
    def has_supabase(self) -> bool:
        return bool(self.supabase_url and self.supabase_service_role_key)

    @property
    def has_data_go_kr(self) -> bool:
        return bool(self.data_go_kr_service_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()
