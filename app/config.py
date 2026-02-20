from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    app_secret_key: str = "change-this-secret"
    admin_username: str = "admin"
    admin_password: str = "portfolio2024"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 480
    database_url: str = "sqlite+aiosqlite:///./portfolio.db"
    upload_dir: str = "uploads"


settings = Settings()
