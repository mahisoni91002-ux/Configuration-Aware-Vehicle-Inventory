"""SQLAlchemy model for Inventory Vehicles (physical vehicle stock)."""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base


class InventoryVehicle(Base):
    """
    Physical vehicle unit present in dealership stock.
    Points to a verified Configuration entity.
    """

    __tablename__ = "inventory_vehicles"

    id = Column(Integer, primary_key=True, index=True)
    vin = Column(String(17), unique=True, nullable=False, index=True)
    configuration_id = Column(
        Integer,
        ForeignKey("configurations.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    dealership_location = Column(String(150), nullable=False, index=True)
    stock_status = Column(String(50), default="IN_STOCK", nullable=False, index=True)
    # Statuses: IN_STOCK, RESERVED, SOLD, IN_TRANSIT
    mileage = Column(Integer, default=0, nullable=False)
    listed_price = Column(Float, nullable=False)
    exterior_color = Column(String(50), default="Pearl White", nullable=False)
    date_added = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    configuration = relationship("Configuration", back_populates="inventory_vehicles")

    def __repr__(self):
        return f"<InventoryVehicle(vin='{self.vin}', status='{self.stock_status}', price={self.listed_price})>"
