"""API router aggregator."""

from fastapi import APIRouter
from app.api.vehicles import router as vehicles_router
from app.api.features import router as features_router
from app.api.rules import router as rules_router
from app.api.configurations import router as configurations_router
from app.api.inventory import router as inventory_router

api_router = APIRouter()

api_router.include_router(vehicles_router)
api_router.include_router(features_router)
api_router.include_router(rules_router)
api_router.include_router(configurations_router)
api_router.include_router(inventory_router)
