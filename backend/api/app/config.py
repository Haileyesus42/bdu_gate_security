from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///./bit_hardware_verification.db"
    jwt_secret: str = "dev-secret-change-me"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 30
    refresh_token_days: int = 30
    ocr_service_url: str = "http://127.0.0.1:8100"

    class Config:
        env_prefix = "BIT_"


settings = Settings()
