"""API router for Features/Options and Packages."""

from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.feature import Feature, Package
from app.schemas.feature import FeatureResponse, PackageResponse

router = APIRouter(tags=["Features & Packages"])


@router.get("/features", response_model=List[FeatureResponse])
def get_features(
    category: Optional[str] = Query(None, description="Filter features by category"),
    db: Session = Depends(get_db),
):
    """Retrieve all configurable features and standalone options."""
    query = db.query(Feature)
    if category:
        query = query.filter(Feature.category == category)
    return query.all()


@router.get("/packages", response_model=List[PackageResponse])
def get_packages(db: Session = Depends(get_db)):
    """Retrieve all bundled packages and their included features."""
    return db.query(Package).all()
