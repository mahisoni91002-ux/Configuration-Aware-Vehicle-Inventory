"""API router for Inventory Vehicles."""

from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload
from app.db.session import get_db
from app.models.inventory import InventoryVehicle
from app.models.configuration import Configuration
from app.schemas.inventory import InventoryVehicleResponse

router = APIRouter(tags=["Inventory"])


@router.get("/inventory", response_model=List[InventoryVehicleResponse])
def get_inventory(
    stock_status: Optional[str] = Query(None, description="Filter by stock status (e.g. IN_STOCK, RESERVED)"),
    location: Optional[str] = Query(None, description="Filter by dealership location"),
    db: Session = Depends(get_db),
):
    """
    Retrieve real-time physical inventory vehicles currently in dealer stock or in transit.
    """
    query = db.query(InventoryVehicle).options(
        joinedload(InventoryVehicle.configuration).joinedload(Configuration.trim),
        joinedload(InventoryVehicle.configuration).joinedload(Configuration.features),
        joinedload(InventoryVehicle.configuration).joinedload(Configuration.packages),
    )

    if stock_status:
        query = query.filter(InventoryVehicle.stock_status == stock_status.upper())
    if location:
        query = query.filter(InventoryVehicle.dealership_location.ilike(f"%{location}%"))

    return query.order_by(InventoryVehicle.date_added.desc()).all()
