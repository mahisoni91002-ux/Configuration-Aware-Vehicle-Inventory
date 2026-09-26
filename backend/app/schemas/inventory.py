"""Pydantic schemas for Inventory Vehicles."""

from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import Optional
from app.schemas.configuration import ConfigurationResponse


class InventoryVehicleResponse(BaseModel):
    id: int
    vin: str
    configuration_id: int
    dealership_location: str
    stock_status: str
    mileage: int
    listed_price: float
    exterior_color: str
    date_added: datetime
    configuration: Optional[ConfigurationResponse] = None

    model_config = ConfigDict(from_attributes=True)
