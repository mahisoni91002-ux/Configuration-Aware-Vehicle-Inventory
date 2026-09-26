"""SQLAlchemy models for Features, Options, and Packages."""

from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, Table
from sqlalchemy.orm import relationship
from app.db.base import Base

# Association table between Package and Feature (Many-to-Many)
package_features = Table(
    "package_features",
    Base.metadata,
    Column("package_id", Integer, ForeignKey("packages.id", ondelete="CASCADE"), primary_key=True),
    Column("feature_id", Integer, ForeignKey("features.id", ondelete="CASCADE"), primary_key=True),
)


class Feature(Base):
    """Individual vehicle feature/option (e.g., Sunroof, AWD, Heated Seats)."""

    __tablename__ = "features"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    category = Column(String(50), nullable=False)  # e.g., Safety, Interior, Technology, Performance, Exterior
    description = Column(Text, nullable=True)
    additional_price = Column(Float, default=0.0, nullable=False)

    # Relationships
    packages = relationship(
        "Package",
        secondary=package_features,
        back_populates="features",
    )
    configurations = relationship(
        "Configuration",
        secondary="configuration_features",
        back_populates="features",
    )

    def __repr__(self):
        return f"<Feature(id={self.id}, name='{self.name}', price={self.additional_price})>"


class Package(Base):
    """Bundled option package (e.g., Tech Luxury Package, Towing Package)."""

    __tablename__ = "packages"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    price = Column(Float, default=0.0, nullable=False)

    # Relationships
    features = relationship(
        "Feature",
        secondary=package_features,
        back_populates="packages",
    )
    configurations = relationship(
        "Configuration",
        secondary="configuration_packages",
        back_populates="packages",
    )

    def __repr__(self):
        return f"<Package(id={self.id}, name='{self.name}', price={self.price})>"
