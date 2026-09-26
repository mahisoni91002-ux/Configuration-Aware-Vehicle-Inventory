"""API router for Configuration validation, creation, and listing."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.db.session import get_db
from app.models.feature import Feature, Package
from app.models.configuration import Configuration
from app.models.vehicle import Trim, VehicleModel
from app.schemas.configuration import (
    ConfigurationValidateRequest,
    ConfigurationValidateResponse,
    ConfigurationCreateRequest,
    ConfigurationResponse,
)
from app.services.configuration_engine import ConfigurationEngine

router = APIRouter(tags=["Configurations"])


@router.get("/configurations", response_model=List[ConfigurationResponse])
def get_configurations(db: Session = Depends(get_db)):
    """Retrieve all saved configurations with trims, features, and packages."""
    return (
        db.query(Configuration)
        .options(
            joinedload(Configuration.trim).joinedload(Trim.model).joinedload(VehicleModel.make),
            joinedload(Configuration.features),
            joinedload(Configuration.packages),
        )
        .order_by(Configuration.created_at.desc())
        .all()
    )


@router.post("/configurations/validate", response_model=ConfigurationValidateResponse)
def validate_configuration(
    payload: ConfigurationValidateRequest,
    db: Session = Depends(get_db),
):
    """
    Validate a chosen configuration (Trim + Options + Packages) against all compatibility rules.
    Returns whether the build is valid, reasons for conflicts/missing prerequisites, and the exact price breakdown.
    """
    return ConfigurationEngine.validate_and_calculate(
        db=db,
        trim_id=payload.trim_id,
        feature_ids=payload.feature_ids,
        package_ids=payload.package_ids,
    )


@router.post("/configurations", response_model=ConfigurationResponse, status_code=status.HTTP_201_CREATED)
def create_configuration(
    payload: ConfigurationCreateRequest,
    db: Session = Depends(get_db),
):
    """
    Persist a valid vehicle configuration to the database.
    Re-validates configuration to guarantee data integrity.
    """
    validation = ConfigurationEngine.validate_and_calculate(
        db=db,
        trim_id=payload.trim_id,
        feature_ids=payload.feature_ids,
        package_ids=payload.package_ids,
    )

    if not validation.is_valid:
        error_reasons = validation.conflicts + validation.missing_requirements
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "message": "Cannot save invalid configuration",
                "reasons": error_reasons,
                "validation": validation.model_dump(),
            },
        )

    # Fetch features and packages to associate
    features = (
        db.query(Feature).filter(Feature.id.in_(payload.feature_ids)).all()
        if payload.feature_ids
        else []
    )
    packages = (
        db.query(Package).filter(Package.id.in_(payload.package_ids)).all()
        if payload.package_ids
        else []
    )

    new_config = Configuration(
        trim_id=payload.trim_id,
        base_price=validation.base_price,
        options_price=validation.options_price,
        packages_price=validation.packages_price,
        calculated_price=validation.total_price,
        configuration_status="VALID",
        features=features,
        packages=packages,
    )

    db.add(new_config)
    db.commit()
    db.refresh(new_config)
    return new_config
