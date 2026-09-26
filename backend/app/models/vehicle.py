"""SQLAlchemy models for Vehicle Makes, Models, and Trims."""

from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base


class VehicleMake(Base):
    """Automobile Manufacturer / Brand (e.g., Tata, Mahindra, Hyundai)."""

    __tablename__ = "makes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)

    # Relationships
    models = relationship(
        "VehicleModel",
        back_populates="make",
        cascade="all, delete-orphan",
        order_by="VehicleModel.name",
    )

    def __repr__(self):
        return f"<VehicleMake(id={self.id}, name='{self.name}')>"


class VehicleModel(Base):
    """Specific vehicle line (e.g., Tata Nexon, Mahindra XUV700)."""

    __tablename__ = "models"

    id = Column(Integer, primary_key=True, index=True)
    make_id = Column(
        Integer,
        ForeignKey("makes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name = Column(String(100), nullable=False, index=True)
    model_year = Column(Integer, nullable=False)
    body_type = Column(String(50), nullable=False)  # e.g., Compact SUV, Mid-Size SUV, Sedan
    description = Column(Text, nullable=True)

    # Relationships
    make = relationship("VehicleMake", back_populates="models")
    trims = relationship(
        "Trim",
        back_populates="model",
        cascade="all, delete-orphan",
        order_by="Trim.base_price",
    )

    def __repr__(self):
        return f"<VehicleModel(id={self.id}, name='{self.name}', year={self.model_year})>"


class Trim(Base):
    """Trim level for a vehicle model (e.g., Base, Creative, Fearless Plus)."""

    __tablename__ = "trims"

    id = Column(Integer, primary_key=True, index=True)
    model_id = Column(
        Integer,
        ForeignKey("models.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name = Column(String(100), nullable=False, index=True)
    base_price = Column(Float, nullable=False)
    engine = Column(String(100), nullable=False)  # e.g., "1.2L Turbo Petrol"
    transmission = Column(String(50), nullable=False)  # e.g., "Manual", "Automatic", "DCT"
    drivetrain = Column(String(50), nullable=False)  # e.g., "FWD", "AWD", "RWD"

    # Relationships
    model = relationship("VehicleModel", back_populates="trims")
    configurations = relationship("Configuration", back_populates="trim")

    def __repr__(self):
        return f"<Trim(id={self.id}, name='{self.name}', base_price={self.base_price})>"
