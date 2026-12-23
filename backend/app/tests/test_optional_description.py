from collections.abc import Iterator
from contextlib import contextmanager

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.main import app
from app.repositories.spots import MemorySpotRepository
from app.tests.test_spot_creation import _payload, _registration_payload


@contextmanager
def _client() -> Iterator[TestClient]:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            client.post("/api/spots/owner/registration/complete", json=_registration_payload())
            yield client
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)


@pytest.mark.parametrize("description", ["", None])
def test_spot_can_be_created_without_description(description) -> None:
    payload = _payload()
    if description is None:
        del payload["description"]
    else:
        payload["description"] = description
    with _client() as client:
        response = client.post("/api/spots", json=payload)
    assert response.status_code == 201
    assert response.json()["description"] == ""


def test_create_spot_rejects_null_description() -> None:
    payload = _payload() | {"description": None}
    with _client() as client:
        response = client.post("/api/spots", json=payload)
    assert response.status_code == 422


@pytest.mark.parametrize(("start", "end", "status"), [("00:00", "00:00", 201), ("09:00", "09:00", 422)])
def test_create_spot_accepts_only_midnight_as_equal_window_times(start, end, status) -> None:
    payload = _payload()
    payload["weekly_windows"]["mon"] = {"from": start, "to": end}
    with _client() as client:
        response = client.post("/api/spots", json=payload)
    assert response.status_code == status


@pytest.mark.parametrize(("description", "status"), [("", 200), (None, 422)])
def test_owner_can_clear_description_but_not_set_null(description, status) -> None:
    with _client() as client:
        created = client.post("/api/spots", json=_payload())
        response = client.patch(
            f"/api/spots/{created.json()['id']}",
            json={"description": description},
        )
    assert response.status_code == status
    if status == 200:
        assert response.json()["description"] == ""


def test_reservation_returns_empty_description_and_keeps_it_private() -> None:
    with _client() as client:
        created = client.post("/api/spots", json=_payload() | {"description": ""})
        spot_id = created.json()["id"]
        reservation = client.post(
            "/api/reservations",
            json={
                "spot_id": spot_id,
                "starts_at": "2098-12-15T08:00:00+01:00",
                "ends_at": "2098-12-15T09:00:00+01:00",
                "vehicle_plate": "KE 123 AB",
                "attempt_id": "optional-description",
            },
        )
        public = client.get(
            "/api/spots/nearby",
            params={"center_latitude": 48.719, "center_longitude": 21.251, "radius_m": 100},
        )
    assert reservation.status_code == 201
    assert reservation.json()["description"] == ""
    public_spot = next(item for item in public.json() if item["id"] == spot_id)
    assert "description" not in public_spot
    assert "address" not in public_spot
    assert "entry_code" not in public_spot
