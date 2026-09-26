"""API router for Configuration Rules."""

from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.rule import ConfigurationRule
from app.schemas.rule import RuleResponse

router = APIRouter(tags=["Rules"])


@router.get("/rules", response_model=List[RuleResponse])
def get_rules(
    rule_type: Optional[str] = Query(None, description="Filter rules by type (e.g. CONFLICT, REQUIRES)"),
    active_only: bool = Query(True, description="Return only active rules"),
    db: Session = Depends(get_db),
):
    """Retrieve all compatibility rules configured in the database."""
    query = db.query(ConfigurationRule)
    if active_only:
        query = query.filter(ConfigurationRule.is_active == True)
    if rule_type:
        query = query.filter(ConfigurationRule.rule_type == rule_type)
    return query.all()
