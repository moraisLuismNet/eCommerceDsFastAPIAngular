import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional

class Settings(BaseSettings):
    PORT: int = 5000
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:3001"
    JWT_KEY: str = "secret"
    
    # DB
    DB_PROVIDER: str = "PostgreSQL"
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_DATABASE: str = "eCommerceDs"
    DB_USER: str = "postgres"
    DB_PASSWORD: str = "root"
    
    # Swagger
    SWAGGER_TITLE: str = "eCommerceDsFastAPI API"
    
    # Email
    EMAIL_FROM_EMAIL: str = "luism.desarrollo@gmail.com"
    EMAIL_FROM_NAME: str = "eCommerceDs"
    EMAIL_BREVO_API_KEY: str = ""
    EMAIL_ADMIN_EMAIL: str = "luism.desarrollo@gmail.com"
    
    # Stripe
    STRIPE_SECRET_KEY: str = ""
    STRIPE_PUBLISHABLE_KEY: str = ""
    STRIPE_SUCCESS_URL: str = "http://localhost:4200/payment/success"
    STRIPE_CANCEL_URL: str = "http://localhost:4200/payment/cancel"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )
    
    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]
        
    @property
    def sync_database_url(self) -> str:
        # Defaulting to psycopg2 driver for sync
        return f"postgresql+psycopg2://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_DATABASE}"

settings = Settings()
