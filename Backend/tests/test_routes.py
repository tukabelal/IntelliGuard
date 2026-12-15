"""The API exposes the routes the frontend calls."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app


def _paths() -> dict[str, set[str]]:
    """Path -> the HTTP methods the app answers on it."""
    schema = app.openapi()
    return {
        path: {method.upper() for method in operations}
        for path, operations in schema["paths"].items()
    }


def test_expected_routes_are_registered():
    paths = _paths()
    expected = {
        "/auth/login": {"POST"},
        "/auth/me": {"GET"},
        "/auth/change-password": {"POST"},
        "/auth/delete-account": {"DELETE"},
        "/suspects": {"GET", "POST"},
        "/suspects/{suspect_id}": {"GET", "PUT", "DELETE"},
        "/suspects/{suspect_id}/media": {"POST"},
        "/officers": {"GET", "POST"},
        "/officers/{officer_id}": {"GET", "PUT", "DELETE"},
        "/database": {"GET"},
        "/detect/": {"POST"},
        "/health": {"GET"},
    }

    for path, methods in expected.items():
        assert path in paths, f"{path} is missing"
        assert methods <= paths[path], f"{path} does not answer {methods - paths[path]}"


def test_health_reports_ok():
    with TestClient(app) as client:
        response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
