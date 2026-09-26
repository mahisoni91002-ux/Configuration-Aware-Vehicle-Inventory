"""Pydantic schemas for Vehicle Makes, Models, and Trims."""

from pydantic import BaseModel, ConfigDict
from typing import Optional, List


class TrimBase(BaseModel):
    name: str
    base_price: float
    engine: str
    transmission: str
    drivetrain: str


class TrimResponse(TrimBase):
    id: int
    model_id: int
    model_config = ConfigDict(from_attributes=True)


class VehicleModelBase(BaseModel):
    name: str
    model_year: int
    body_type: str
    description: Optional[str] = None


class VehicleModelResponse(VehicleModelBase):
    id: int
    make_id: int
    trims: List[TrimResponse] = []
    model_config = ConfigDict(from_attributes=True)


class VehicleMakeBase(BaseModel):
    name: str


class VehicleMakeResponse(VehicleMakeBase):
    id: int
    models: List[VehicleModelResponse] = []
    model_config = ConfigDict(from_attributes=True)


class VehicleDetailResponse(VehicleModelBase):
    id: int
    make_id: int
    make: VehicleMakeBase
    trims: List[TrimResponse] = []
    model_config = ConfigDict(from_attributes=True)
