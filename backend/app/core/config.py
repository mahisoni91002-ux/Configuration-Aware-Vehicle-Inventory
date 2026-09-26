"""Core configuration module for the Configuration-Aware Vehicle Inventory system."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Configuration-Aware Vehicle Inventory"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = "super-secret-key-for-development-prototype-change-in-prod"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day
    DATABASE_URL: str = "sqlite:///./vehicle_inventory.db"
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]

    model_config = SettingsConfigDict(case_sensitive=True)


settings = Settings()
