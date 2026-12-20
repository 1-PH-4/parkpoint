import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.domain.geo import haversine_m
from app.main import app
from app.repositories.spots import MemorySpotRepository


def _payload() -> dict:
    return {
        "name": "Garage Centre",
        "address": "Trieda SNP 12",
        "district": "Staré Mesto",
        "latitude": 48.719,
        "longitude": 21.251,
        "photos": ["/mock-images/spot-20.jpg"],
        "spot_type": "covered",
        "entry_method": "code",
        "max_vehicle_height_cm": 200,
        "capacity": 1,
        "entry_code": "1234",
        "description": "Entry instructions are private.",
        "price": 1.25,
        "weekly_windows": {
            "mon": {"from": "08:00", "to": "18:00"},
            "tue": None,
        },
    }


def _registration_payload() -> dict:
    return {
        "provider_type": "private",
        "provider_details_complete": True,
        "phone_complete": True,
        "mock_payout_setup_complete": True,
        "provider_declaration_accepted": True,
    }


def test_registered_provider_type_is_used_for_existing_pending_spots() -> None:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    payload = _payload()
    registration = _registration_payload()
    registration["provider_type"] = "business"
    try:
        with TestClient(app) as client:
            created = client.post("/api/spots", json=payload)
            completed = client.post(
                "/api/spots/owner/registration/complete",
                json=registration,
            )
            activated = client.put(
                f"/api/spots/{created.json()['id']}/status",
                json={"status": "active"},
            )
            nearby = client.get(
                "/api/spots/nearby",
                params={
                    "center_latitude": payload["latitude"],
                    "center_longitude": payload["longitude"],
                    "radius_m": 100,
                },
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert created.status_code == 201
    assert created.json()["status"] == "pending"
    assert completed.status_code == 200
    assert activated.status_code == 200
    listed_spot = next(
        item for item in nearby.json() if item["id"] == created.json()["id"]
    )
    assert listed_spot["provider_type"] == "business"


def test_spot_creation_uses_registered_provider_type() -> None:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    registration = _registration_payload()
    registration["provider_type"] = "business"
    try:
        with TestClient(app) as client:
            completed = client.post(
                "/api/spots/owner/registration/complete",
                json=registration,
            )
            created = client.post("/api/spots", json=_payload())
            nearby = client.get(
                "/api/spots/nearby",
                params={
                    "center_latitude": 48.719,
                    "center_longitude": 21.251,
                    "radius_m": 100,
                },
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert completed.status_code == 200
    assert created.status_code == 201
    public_spot = next(item for item in nearby.json() if item["id"] == created.json()["id"])
    assert public_spot["provider_type"] == "business"


def test_owner_can_create_spot_and_public_search_hides_private_fields() -> None:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            registration = client.post(
                "/api/spots/owner/registration/complete",
                json=_registration_payload(),
            )
            response = client.post("/api/spots", json=_payload())
            owner_spots = client.get("/api/spots/owner")
            nearby = client.get(
                "/api/spots/nearby",
                params={
                    "center_latitude": 48.719,
                    "center_longitude": 21.251,
                    "radius_m": 100,
                    "limit": 10,
                },
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert registration.status_code == 200
    assert response.status_code == 201
    assert response.json() == {
        "id": 1,
        "name": "Garage Centre",
        "address": "Trieda SNP 12",
        "city": "Košice",
        "price": 1.25,
        "status": "active",
        "photos": ["/mock-images/spot-20.jpg"],
    }
    assert owner_spots.status_code == 200
    assert [spot["id"] for spot in owner_spots.json()] == [1]
    assert nearby.status_code == 200
    public_spot = next(item for item in nearby.json() if item["id"] == 1)
    approximate_longitude, approximate_latitude = public_spot["position"]
    distance_m = haversine_m(
        48.719,
        21.251,
        approximate_latitude,
        approximate_longitude,
    )
    assert 20 <= distance_m <= 85
    assert "address" not in public_spot
    assert "description" not in public_spot
    assert "entry_code" not in public_spot


@pytest.mark.anyio
async def test_owner_spot_stays_pending_until_registration_is_complete() -> None:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    payload = _payload()
    params = {
        "center_latitude": payload["latitude"],
        "center_longitude": payload["longitude"],
        "radius_m": 100,
        "limit": 10,
    }
    try:
        with TestClient(app) as client:
            created = client.post("/api/spots", json=payload)
            pending_spot = await repository.get_by_id(created.json()["id"])
            owner_spots = client.get("/api/spots/owner")
            premature_activation = client.put(
                f"/api/spots/{created.json()['id']}/status",
                json={"status": "active"},
            )
            incomplete_registration = _registration_payload()
            incomplete_registration["provider_declaration_accepted"] = False
            rejected_completion = client.post(
                "/api/spots/owner/registration/complete",
                json=incomplete_registration,
            )
            activation_after_rejection = client.put(
                f"/api/spots/{created.json()['id']}/status",
                json={"status": "active"},
            )
            unpublished_search = client.get("/api/spots/nearby", params=params)
            completed = client.post(
                "/api/spots/owner/registration/complete",
                json={
                    **_registration_payload(),
                    "provider_type": "business",
                },
            )
            activation = client.put(
                f"/api/spots/{created.json()['id']}/status",
                json={"status": "active"},
            )
            published_search = client.get("/api/spots/nearby", params=params)
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert created.status_code == 201
    assert created.json()["status"] == "pending"
    assert pending_spot is not None
    assert pending_spot.provider_type is None
    assert owner_spots.status_code == 200
    assert owner_spots.json()[0]["status"] == "pending"
    assert premature_activation.status_code == 409
    assert rejected_completion.status_code == 409
    assert activation_after_rejection.status_code == 409
    assert unpublished_search.status_code == 200
    assert created.json()["id"] not in {
        item["id"] for item in unpublished_search.json()
    }
    assert completed.status_code == 200
    assert completed.json() == {"status": "complete"}
    assert activation.status_code == 200
    assert activation.json()["status"] == "active"
    published_spot = next(
        item for item in published_search.json() if item["id"] == created.json()["id"]
    )
    assert published_spot["provider_type"] == "business"


def test_create_spot_rejects_missing_entry_code() -> None:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    payload = _payload()
    payload["entry_code"] = None
    try:
        with TestClient(app) as client:
            response = client.post("/api/spots", json=payload)
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert response.status_code == 422


def test_create_spot_rejects_missing_cover_photo() -> None:
    payload = _payload()
    payload["photos"] = []

    with TestClient(app) as client:
        response = client.post("/api/spots", json=payload)

    assert response.status_code == 422


def test_create_spot_accepts_three_photos() -> None:
    payload = _payload()
    payload["photos"] = [
        "/mock-images/cover.jpg",
        "/mock-images/entrance.jpg",
        "/mock-images/sign.jpg",
    ]

    with TestClient(app) as client:
        response = client.post("/api/spots", json=payload)

    assert response.status_code == 201
    assert response.json()["photos"] == payload["photos"]


def test_create_spot_rejects_more_than_three_photos() -> None:
    payload = _payload()
    payload["photos"] = [
        "/mock-images/cover.jpg",
        "/mock-images/entrance.jpg",
        "/mock-images/sign.jpg",
        "/mock-images/extra.jpg",
    ]

    with TestClient(app) as client:
        response = client.post("/api/spots", json=payload)

    assert response.status_code == 422


def test_create_spot_rejects_non_half_hour_availability() -> None:
    payload = _payload()
    payload["weekly_windows"]["mon"]["from"] = "08:15"

    with TestClient(app) as client:
        response = client.post("/api/spots", json=payload)

    assert response.status_code == 422
