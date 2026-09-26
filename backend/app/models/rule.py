"""SQLAlchemy model for Configuration and Compatibility Rules."""

from sqlalchemy import Column, Integer, String, Text, Boolean
from app.db.base import Base


class ConfigurationRule(Base):
    """
    Flexible rule entity for configuration compatibility:
    - CONFLICT: Item A cannot be selected with Item B.
    - REQUIRES: Item A requires Item B to also be present.
    - TRIM_RESTRICTION: Item A is restricted (ONLY_ALLOWED_ON or NOT_ALLOWED_ON) specific trims.
    - PACKAGE_REQUIREMENT: Package requires a specific feature, trim, or spec.
    """

    __tablename__ = "configuration_rules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)

    # Rule Classification: CONFLICT, REQUIRES, TRIM_RESTRICTION, PACKAGE_REQUIREMENT
    rule_type = Column(String(50), nullable=False, index=True)

    # Source Item (the item triggering the rule)
    # Types: "FEATURE", "PACKAGE", "TRIM", "TRIM_PROPERTY"
    source_type = Column(String(50), nullable=False)
    source_id = Column(Integer, nullable=True, index=True)  # ID of Feature, Package, or Trim
    source_property = Column(String(50), nullable=True)     # e.g., "transmission", "drivetrain"
    source_value = Column(String(100), nullable=True)       # e.g., "Manual", "FWD"

    # Target Item (the required or conflicting item)
    # Types: "FEATURE", "PACKAGE", "TRIM", "TRIM_PROPERTY"
    target_type = Column(String(50), nullable=False)
    target_id = Column(Integer, nullable=True, index=True)  # ID of Feature, Package, or Trim
    target_property = Column(String(50), nullable=True)     # e.g., "drivetrain", "engine"
    target_value = Column(String(100), nullable=True)       # e.g., "AWD"

    # Condition operator: "CONFLICTS_WITH", "REQUIRES", "ONLY_ALLOWED_ON", "NOT_ALLOWED_ON"
    condition_operator = Column(String(50), default="CONFLICTS_WITH", nullable=False)

    # User-friendly explanation shown if the rule is violated
    error_message = Column(String(255), nullable=False)

    # Allows enabling/disabling rules in admin without deleting records
    is_active = Column(Boolean, default=True, nullable=False)

    def __repr__(self):
        return f"<ConfigurationRule(id={self.id}, name='{self.name}', type='{self.rule_type}')>"
