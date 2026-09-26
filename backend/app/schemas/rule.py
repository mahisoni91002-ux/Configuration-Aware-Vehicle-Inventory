"""Pydantic schemas for Configuration Rules."""

from pydantic import BaseModel, ConfigDict
from typing import Optional


class RuleResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    rule_type: str
    source_type: str
    source_id: Optional[int] = None
    source_property: Optional[str] = None
    source_value: Optional[str] = None
    target_type: str
    target_id: Optional[int] = None
    target_property: Optional[str] = None
    target_value: Optional[str] = None
    condition_operator: str
    error_message: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)
