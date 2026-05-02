from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.api.api import api_router
from app.core.config import settings
from app.worker.email_worker import start_worker
# Make sure to import all models so SQLAlchemy maps them properly
import app.models

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    start_worker()
    yield
    # Shutdown
    # We could shutdown the scheduler here if needed

app = FastAPI(
    title=settings.SWAGGER_TITLE,
    description="eCommerceDsFastAPI API Documentation",
    version="1.0.0",
    docs_url="/api-docs",
    redoc_url=None,
    openapi_url="/swagger.json",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Authorization"]
)

app.include_router(api_router, prefix="/api")
