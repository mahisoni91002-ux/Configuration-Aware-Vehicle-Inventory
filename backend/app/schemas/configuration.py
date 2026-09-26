"""Pydantic schemas for Vehicle Configurations and Validation."""

from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List
from app.schemas.vehicle import TrimResponse
from app.schemas.feature import FeatureResponse, PackageResponse


class ConfigurationValidateRequest(BaseModel):
    trim_id: int
    feature_ids: List[int] = Field(default_factory=list)
    package_ids: List[int] = Field(default_factory=list)


class ConfigurationValidateResponse(BaseModel):
    is_valid: bool
    status: str  # "VALID" or "INVALID"
    base_price: float
    options_price: float
    packages_price: float
    total_price: float
    selected_trim: Optional[TrimResponse] = None
    selected_features: List[FeatureResponse] = []
    selected_packages: List[PackageResponse] = []
    effective_features: List[str] = []
    conflicts: List[str] = []
    missing_requirements: List[str] = []
    warnings: List[str] = []


class ConfigurationCreateRequest(BaseModel):
    trim_id: int
    feature_ids: List[int] = Field(default_factory=list)
    package_ids: List[int] = Field(default_factory=list)


class ConfigurationResponse(BaseModel):
    id: int
    trim_id: int
    base_price: float
    options_price: float
    packages_price: float
    calculated_price: float
    configuration_status: str
    created_at: datetime
    trim: Optional[TrimResponse] = None
    features: List[FeatureResponse] = []
    packages: List[PackageResponse] = []

    model_config = ConfigDict(from_attributes=True)
