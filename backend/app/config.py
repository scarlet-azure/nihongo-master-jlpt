from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "NihongoMaster JLPT API"
    API_V1_PREFIX: str = "/api/v1"
    DATABASE_URL: str = "sqlite+aiosqlite:///./nihongomaster.db"
    REDIS_URL: str = ""
    SECRET_KEY: str = "nihongomaster-dev-secret-key-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    CORS_ORIGINS: str = (
        "https://belajarjepang.id,https://www.belajarjepang.id,"
        "http://localhost:3000,http://127.0.0.1:3000,"
        "capacitor://localhost,https://localhost,http://localhost"
    )
    ENABLE_DOCS: bool = False
    ADMIN_EMAIL: str = "admin@belajarjepang.id"
    ADMIN_PASSWORD: str = "AdminBelajarJepang2026!"
    ADMIN_NAME: str = "Super Admin"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.0-flash"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


settings = Settings()
