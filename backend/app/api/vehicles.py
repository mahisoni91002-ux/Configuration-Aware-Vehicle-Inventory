"""API router for Vehicles, Models, and Trims."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from app.db.session import get_db
from app.models.vehicle import VehicleMake, VehicleModel, Trim
from app.schemas.vehicle import (
    VehicleMakeResponse,
    VehicleMakeWithModelsResponse,
    VehicleModelResponse,
    VehicleDetailResponse,
    TrimResponse,
)

router = APIRouter(tags=["Vehicles"])


@router.get("/makes", response_model=List[VehicleMakeWithModelsResponse])
def get_makes(db: Session = Depends(get_db)):
    """Retrieve all vehicle makes with their associated models."""
    return db.query(VehicleMake).options(
        joinedload(VehicleMake.models).joinedload(VehicleModel.trims)
    ).all()


@router.get("/vehicles", response_model=List[VehicleModelResponse])
def get_vehicles(
    make_id: Optional[int] = Query(None, description="Filter by Make ID"),
    db: Session = Depends(get_db),
):
    """Retrieve all vehicle models with their associated make and trims."""
    query = db.query(VehicleModel).options(
        joinedload(VehicleModel.make),
        joinedload(VehicleModel.trims),
    )
    if make_id:
        query = query.filter(VehicleModel.make_id == make_id)
    return query.all()


@router.get("/vehicles/{id}", response_model=VehicleDetailResponse)
def get_vehicle_by_id(id: int, db: Session = Depends(get_db)):
    """Retrieve details for a single vehicle model including trims."""
    vehicle = (
        db.query(VehicleModel)
        .options(joinedload(VehicleModel.make), joinedload(VehicleModel.trims))
        .filter(VehicleModel.id == id)
        .first()
    )
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle model with ID {id} not found",
        )
    return vehicle


@router.get("/trims", response_model=List[TrimResponse])
def get_trims(
    model_id: Optional[int] = Query(None, description="Filter trims by Model ID"),
    db: Session = Depends(get_db),
):
    """Retrieve available trims, optionally filtered by model."""
    query = db.query(Trim).options(
        joinedload(Trim.model).joinedload(VehicleModel.make)
    )
    if model_id:
        query = query.filter(Trim.model_id == model_id)
    return query.all()
