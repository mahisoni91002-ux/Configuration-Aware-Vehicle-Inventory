"""Unit tests for backend scaffolding and health endpoint."""

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "Welcome to" in data["message"]
    assert "health_check" in data


def test_health_check_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert data["database"] == "sqlite_ready"
    assert "timestamp" in data


def test_system_info_endpoint():
    response = client.get("/api/info")
    assert response.status_code == 200
    data = response.json()
    assert "Configuration-Aware Vehicle Inventory" in data["project"]
    assert len(data["modules"]) > 0
