"""SQLAlchemy model for Users and Roles."""

from sqlalchemy import Column, Integer, String, Boolean
from app.db.base import Base


class User(Base):
    """
    User entity with basic role-based access representation:
    Roles: ADMIN, DEALER, CUSTOMER
    """

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="CUSTOMER", nullable=False)  # ADMIN, DEALER, CUSTOMER
    is_active = Column(Boolean, default=True, nullable=False)

    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}', role='{self.role}')>"
