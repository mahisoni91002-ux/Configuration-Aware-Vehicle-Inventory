"""Pydantic schemas for Vehicle Makes, Models, and Trims."""

from pydantic import BaseModel, ConfigDict
from typing import Optional, List


class VehicleMakeBase(BaseModel):
    name: str


class VehicleMakeResponse(VehicleMakeBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class VehicleModelSummary(BaseModel):
    id: int
    name: str
    model_year: int
    body_type: str
    make_id: int
    make: Optional[VehicleMakeResponse] = None
    model_config = ConfigDict(from_attributes=True)


class TrimBase(BaseModel):
    name: str
    base_price: float
    engine: str
    transmission: str
    drivetrain: str


class TrimResponse(TrimBase):
    id: int
    model_id: int
    model: Optional[VehicleModelSummary] = None
    model_config = ConfigDict(from_attributes=True)


class VehicleModelBase(BaseModel):
    name: str
    model_year: int
    body_type: str
    description: Optional[str] = None


class VehicleModelResponse(VehicleModelBase):
    id: int
    make_id: int
    make: Optional[VehicleMakeResponse] = None
    trims: List[TrimResponse] = []
    model_config = ConfigDict(from_attributes=True)


class VehicleMakeWithModelsResponse(VehicleMakeBase):
    id: int
    models: List[VehicleModelResponse] = []
    model_config = ConfigDict(from_attributes=True)


class VehicleDetailResponse(VehicleModelBase):
    id: int
    make_id: int
    make: VehicleMakeResponse
    trims: List[TrimResponse] = []
    model_config = ConfigDict(from_attributes=True)
