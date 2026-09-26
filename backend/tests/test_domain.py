"""
Comprehensive test suite for Phase 2:
- Vehicle Domain Data Models
- Configuration Rules Engine (Conflicts, Prerequisites, Trim Restrictions)
- Pricing Calculations
- Inventory API
- Vehicle and Trim Relationships
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db.session import SessionLocal
from app.models.vehicle import VehicleModel, Trim
from app.models.feature import Feature, Package
from app.models.inventory import InventoryVehicle

client = TestClient(app)


@pytest.fixture(scope="module")
def db_items():
    """Fetches key seeded database entities for testing."""
    db = SessionLocal()
    try:
        trims = {t.name: t for t in db.query(Trim).all()}
        features = {f.code: f for f in db.query(Feature).all()}
        packages = {p.code: p for p in db.query(Package).all()}
        return {
            "trims": trims,
            "features": features,
            "packages": packages,
        }
    finally:
        db.close()


# -----------------------------------------------------------------------------
# 1. Valid Configuration Test
# -----------------------------------------------------------------------------
def test_valid_configuration(db_items):
    """Test a compatible trim + options configuration."""
    creative_trim = db_items["trims"]["Nexon Creative (Mid)"]
    sunroof = db_items["features"]["FEAT_SUNROOF"]
    leather = db_items["features"]["FEAT_LEATHER_SEATS"]

    response = client.post(
        "/api/configurations/validate",
        json={
            "trim_id": creative_trim.id,
            "feature_ids": [sunroof.id, leather.id],
            "package_ids": [],
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["is_valid"] is True
    assert data["status"] == "VALID"
    assert len(data["conflicts"]) == 0
    assert len(data["missing_requirements"]) == 0
    assert data["base_price"] == creative_trim.base_price
    assert data["options_price"] == sunroof.additional_price + leather.additional_price
    assert data["total_price"] == creative_trim.base_price + sunroof.additional_price + leather.additional_price


# -----------------------------------------------------------------------------
# 2. Conflicting Features Test (Manual Transmission vs ADAS L2)
# -----------------------------------------------------------------------------
def test_conflicting_features_manual_with_adas(db_items):
    """Test rule conflict: Manual Transmission trim with ADAS Level 2."""
    manual_trim = db_items["trims"]["Nexon Creative (Mid)"]  # Has Manual transmission
    adas = db_items["features"]["FEAT_ADAS"]

    response = client.post(
        "/api/configurations/validate",
        json={
            "trim_id": manual_trim.id,
            "feature_ids": [adas.id],
            "package_ids": [],
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["is_valid"] is False
    assert data["status"] == "INVALID"
    assert any("conflicts with Manual Transmission" in c for c in data["conflicts"])


# -----------------------------------------------------------------------------
# 3. Missing Required Feature Test (Towing Hitch Requires AWD)
# -----------------------------------------------------------------------------
def test_missing_required_feature_towing_without_awd(db_items):
    """Test prerequisite rule: Heavy Duty Towing Hitch requires AWD."""
    creta_sx = db_items["trims"]["Creta SX (Mid)"]  # FWD
    tow_hitch = db_items["features"]["FEAT_TOW"]

    response = client.post(
        "/api/configurations/validate",
        json={
            "trim_id": creta_sx.id,
            "feature_ids": [tow_hitch.id],
            "package_ids": [],
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["is_valid"] is False
    assert data["status"] == "INVALID"
    assert any("requires All-Wheel Drive" in req for req in data["missing_requirements"])


# -----------------------------------------------------------------------------
# 4. Package Requirement Failure (Tech Luxury Package on Base Trim)
# -----------------------------------------------------------------------------
def test_package_requirement_failure_on_base_trim(db_items):
    """Test package restriction: Tech Luxury Package not allowed on Base Smart trim."""
    nexon_base = db_items["trims"]["Nexon Smart (Base)"]
    tech_pkg = db_items["packages"]["PKG_TECH_LUXURY"]

    response = client.post(
        "/api/configurations/validate",
        json={
            "trim_id": nexon_base.id,
            "feature_ids": [],
            "package_ids": [tech_pkg.id],
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["is_valid"] is False
    assert data["status"] == "INVALID"
    assert any("requires at least a Mid or Top trim" in c for c in data["conflicts"])


# -----------------------------------------------------------------------------
# 5. Valid Package Configuration Test
# -----------------------------------------------------------------------------
def test_valid_package_configuration(db_items):
    """Test valid package selection on supported top trim."""
    fearless_trim = db_items["trims"]["Nexon Fearless Plus (Top)"]  # Automatic DCT
    tech_pkg = db_items["packages"]["PKG_TECH_LUXURY"]

    response = client.post(
        "/api/configurations/validate",
        json={
            "trim_id": fearless_trim.id,
            "feature_ids": [],
            "package_ids": [tech_pkg.id],
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["is_valid"] is True
    assert data["status"] == "VALID"
    assert len(data["conflicts"]) == 0
    assert len(data["missing_requirements"]) == 0
    assert len(data["effective_features"]) >= 3  # Sunroof, Audio, 360 Cam from package


# -----------------------------------------------------------------------------
# 6. Correct Price Calculation Test (Handling Bundled vs Standalone)
# -----------------------------------------------------------------------------
def test_correct_price_calculation_and_bundled_dedup(db_items):
    """Verify exact pricing arithmetic and bundled option duplication warning."""
    top_trim = db_items["trims"]["Creta SX (O) Turbo (Top)"]
    tech_pkg = db_items["packages"]["PKG_TECH_LUXURY"]
    sunroof = db_items["features"]["FEAT_SUNROOF"]  # Sunroof is inside tech_pkg!

    response = client.post(
        "/api/configurations/validate",
        json={
            "trim_id": top_trim.id,
            "feature_ids": [sunroof.id],
            "package_ids": [tech_pkg.id],
        },
    )

    assert response.status_code == 200
    data = response.json()
    # Standalone price for Sunroof is waived because it's inside Tech Luxury Package
    expected_total = top_trim.base_price + tech_pkg.price
    assert data["total_price"] == expected_total
    assert data["options_price"] == 0.0
    assert data["packages_price"] == tech_pkg.price
    assert len(data["warnings"]) > 0


# -----------------------------------------------------------------------------
# 7. Inventory Retrieval Test
# -----------------------------------------------------------------------------
def test_inventory_retrieval():
    """Test GET /api/inventory returns seeded stock with valid VINs and filters."""
    response = client.get("/api/inventory")
    assert response.status_code == 200
    vehicles = response.json()
    assert len(vehicles) >= 15

    for v in vehicles:
        assert len(v["vin"]) == 17
        assert v["stock_status"] in ["IN_STOCK", "RESERVED", "SOLD", "IN_TRANSIT"]
        assert v["listed_price"] > 0
        assert v["configuration"] is not None

    # Test filtering by stock status
    response_in_stock = client.get("/api/inventory?stock_status=IN_STOCK")
    assert response_in_stock.status_code == 200
    in_stock_list = response_in_stock.json()
    assert all(item["stock_status"] == "IN_STOCK" for item in in_stock_list)


# -----------------------------------------------------------------------------
# 8. Vehicle / Model Relationships Test
# -----------------------------------------------------------------------------
def test_vehicle_model_relationships():
    """Test GET /api/vehicles and GET /api/vehicles/{id}."""
    response = client.get("/api/vehicles")
    assert response.status_code == 200
    models = response.json()
    assert len(models) >= 3

    model_names = [m["name"] for m in models]
    assert "Tata Nexon" in model_names
    assert "Mahindra XUV700" in model_names
    assert "Hyundai Creta" in model_names

    # Check each model has multiple trims
    for m in models:
        assert len(m["trims"]) >= 2
        for t in m["trims"]:
            assert t["base_price"] > 0
            assert t["engine"]
            assert t["transmission"]

    # Test individual vehicle model detail endpoint
    first_model_id = models[0]["id"]
    detail_res = client.get(f"/api/vehicles/{first_model_id}")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert detail["name"] == models[0]["name"]
    assert detail["make"]["name"] is not None


# -----------------------------------------------------------------------------
# 9. Configuration Creation Endpoint Test
# -----------------------------------------------------------------------------
def test_configuration_create_valid_and_invalid(db_items):
    """Test saving configurations: valid succeeds (201), invalid rejected (400)."""
    fearless_trim = db_items["trims"]["Nexon Fearless Plus (Top)"]
    sunroof = db_items["features"]["FEAT_SUNROOF"]

    # Valid creation
    valid_res = client.post(
        "/api/configurations",
        json={
            "trim_id": fearless_trim.id,
            "feature_ids": [sunroof.id],
            "package_ids": [],
        },
    )
    assert valid_res.status_code == 201
    created_config = valid_res.json()
    assert created_config["id"] is not None
    assert created_config["configuration_status"] == "VALID"
    assert created_config["calculated_price"] == fearless_trim.base_price + sunroof.additional_price

    # Invalid creation (Manual trim with ADAS)
    manual_trim = db_items["trims"]["Nexon Creative (Mid)"]
    adas = db_items["features"]["FEAT_ADAS"]
    invalid_res = client.post(
        "/api/configurations",
        json={
            "trim_id": manual_trim.id,
            "feature_ids": [adas.id],
            "package_ids": [],
        },
    )
    assert invalid_res.status_code == 400
    err_body = invalid_res.json()
    assert "Cannot save invalid configuration" in err_body["detail"]["message"]
