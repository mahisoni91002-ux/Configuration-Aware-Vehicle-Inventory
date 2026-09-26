"""Pydantic schemas for Features and Packages."""

from pydantic import BaseModel, ConfigDict
from typing import Optional, List


class FeatureBase(BaseModel):
    code: str
    name: str
    category: str
    description: Optional[str] = None
    additional_price: float = 0.0


class FeatureResponse(FeatureBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class PackageBase(BaseModel):
    code: str
    name: str
    description: Optional[str] = None
    price: float = 0.0


class PackageResponse(PackageBase):
    id: int
    features: List[FeatureResponse] = []
    model_config = ConfigDict(from_attributes=True)
