"""SQLAlchemy models for Vehicle Configurations and associations."""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Table
from sqlalchemy.orm import relationship
from app.db.base import Base

# Association table between Configuration and Feature
configuration_features = Table(
    "configuration_features",
    Base.metadata,
    Column("configuration_id", Integer, ForeignKey("configurations.id", ondelete="CASCADE"), primary_key=True),
    Column("feature_id", Integer, ForeignKey("features.id", ondelete="CASCADE"), primary_key=True),
)

# Association table between Configuration and Package
configuration_packages = Table(
    "configuration_packages",
    Base.metadata,
    Column("configuration_id", Integer, ForeignKey("configurations.id", ondelete="CASCADE"), primary_key=True),
    Column("package_id", Integer, ForeignKey("packages.id", ondelete="CASCADE"), primary_key=True),
)


class Configuration(Base):
    """
    Represents a specific combination of Trim + Options/Features + Packages.
    Contains computed pricing and validation status.
    """

    __tablename__ = "configurations"

    id = Column(Integer, primary_key=True, index=True)
    trim_id = Column(
        Integer,
        ForeignKey("trims.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    base_price = Column(Float, default=0.0, nullable=False)
    options_price = Column(Float, default=0.0, nullable=False)
    packages_price = Column(Float, default=0.0, nullable=False)
    calculated_price = Column(Float, nullable=False)
    configuration_status = Column(String(50), default="VALID", nullable=False)  # VALID, DRAFT, CUSTOM
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    trim = relationship("Trim", back_populates="configurations")
    features = relationship(
        "Feature",
        secondary=configuration_features,
        back_populates="configurations",
    )
    packages = relationship(
        "Package",
        secondary=configuration_packages,
        back_populates="configurations",
    )
    inventory_vehicles = relationship("InventoryVehicle", back_populates="configuration")

    def __repr__(self):
        return f"<Configuration(id={self.id}, trim_id={self.trim_id}, price={self.calculated_price})>"
