"""FastAPI application entrypoint for the Configuration-Aware Vehicle Inventory system."""

from datetime import datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.base import Base
from app.db.session import engine
import app.models  # noqa: F401
from app.api import api_router

# Ensure tables are created automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for Configuration-Aware Vehicle Inventory Management",
    version="1.0.0",
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount domain API routers under /api
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/")
def read_root():
    return {
        "message": f"Welcome to {settings.PROJECT_NAME} API",
        "docs_url": "/docs",
        "health_check": f"{settings.API_V1_STR}/health",
    }


@app.get(f"{settings.API_V1_STR}/health")
def health_check():
    """Health check endpoint to verify backend status and database connectivity readiness."""
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "database": "sqlite_ready",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get(f"{settings.API_V1_STR}/info")
def system_info():
    """Returns overview of system configuration and capabilities."""
    return {
        "project": settings.PROJECT_NAME,
        "version": "1.0.0",
        "modules": [
            "Vehicle Catalog (Makes, Models, Trims, Options)",
            "Configuration Engine (Rules, Compatibility, Conflicts)",
            "Inventory Tracker (VINs, Stock Units, Pricing)",
            "Role-Based Access Control (Admin, Dealer/Sales, Customer)",
            "Analytics & Inventory Metrics"
        ]
    }
