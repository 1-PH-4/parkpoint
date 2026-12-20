from dataclasses import replace

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.main import app
from app.mock.spots import MOCK_SPOTS
from app.repositories.spots import MemorySpotRepository


@pytest.mark.anyio
async def test_owner_can_pause_and_resume_spot_without_changing_bookings() -> None:
    spot = replace(MOCK_SPOTS[0], id=21)
    repository = MemorySpotRepository(())
    await repository.save_owner_spot(spot)
    await repository.complete_owner_registration(spot.provider_type)
    app.dependency_overrides[get_spot_repository] = lambda: repository

    params = {
        "center_latitude": spot.approximate_latitude,
        "center_longitude": spot.approximate_longitude,
        "radius_m": 100,
    }
    try:
        with TestClient(app) as client:
            initial_search = client.get("/api/spots/nearby", params=params)
            rejected_pending = client.put(
                f"/api/spots/{spot.id}/status",
                json={"status": "pending"},
            )
            unchanged_owner_spots = client.get("/api/spots/owner")
            unchanged_search = client.get("/api/spots/nearby", params=params)
            paused = client.put(
                f"/api/spots/{spot.id}/status",
                json={"status": "paused"},
            )
            owner_spots = client.get("/api/spots/owner")
            paused_search = client.get("/api/spots/nearby", params=params)
            resumed = client.put(
                f"/api/spots/{spot.id}/status",
                json={"status": "active"},
            )
            resumed_search = client.get("/api/spots/nearby", params=params)
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert initial_search.status_code == 200
    assert [item["id"] for item in initial_search.json()] == [spot.id]
    assert rejected_pending.status_code == 422
    assert unchanged_owner_spots.status_code == 200
    assert unchanged_owner_spots.json()[0]["status"] == "active"
    assert unchanged_search.status_code == 200
    assert [item["id"] for item in unchanged_search.json()] == [spot.id]
    assert paused.status_code == 200
    assert paused.json()["status"] == "paused"
    assert owner_spots.status_code == 200
    assert owner_spots.json()[0]["status"] == "paused"
    assert paused_search.status_code == 200
    assert spot.id not in {item["id"] for item in paused_search.json()}
    assert resumed.status_code == 200
    assert resumed.json()["status"] == "active"
    assert resumed_search.status_code == 200
    assert [item["id"] for item in resumed_search.json()] == [spot.id]
    updated_spot = await repository.get_by_id(spot.id)
    assert updated_spot is not None
    assert updated_spot.confirmed_bookings == spot.confirmed_bookings


def test_spot_status_cannot_be_changed_for_a_non_owner_listing() -> None:
    repository = MemorySpotRepository(MOCK_SPOTS)
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            response = client.put(
                "/api/spots/1/status",
                json={"status": "paused"},
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert response.status_code == 404


def test_spot_status_rejects_unknown_status() -> None:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            response = client.put(
                "/api/spots/1/status",
                json={"status": "hidden"},
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert response.status_code == 422
