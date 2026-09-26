"""Pydantic schemas for User and Auth."""

from pydantic import BaseModel, ConfigDict
from typing import Optional


class UserBase(BaseModel):
    name: str
    email: str
    role: str = "CUSTOMER"


class UserResponse(UserBase):
    id: int
    is_active: bool
    model_config = ConfigDict(from_attributes=True)
