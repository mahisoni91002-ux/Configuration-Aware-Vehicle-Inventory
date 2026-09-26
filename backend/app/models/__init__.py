"""Package models exports for SQLAlchemy metadata registration."""

from app.models.vehicle import VehicleMake, VehicleModel, Trim
from app.models.feature import Feature, Package, package_features
from app.models.rule import ConfigurationRule
from app.models.configuration import Configuration, configuration_features, configuration_packages
from app.models.inventory import InventoryVehicle
from app.models.user import User

__all__ = [
    "VehicleMake",
    "VehicleModel",
    "Trim",
    "Feature",
    "Package",
    "package_features",
    "ConfigurationRule",
    "Configuration",
    "configuration_features",
    "configuration_packages",
    "InventoryVehicle",
    "User",
]
