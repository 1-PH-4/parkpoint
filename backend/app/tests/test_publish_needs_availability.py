"""A spot without a weekly window cannot be published, and the last enabled day cannot be
switched off (specification 32a, open point 9)."""

from dataclasses import replace
from datetime import UTC, datetime

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.domain.spot import ConfirmedBooking, WeeklyAvailability
from app.main import app
from app.mock.spots import MOCK_SPOTS
from app.repositories.spots import MemorySpotRepository
from app.tests.test_spot_creation import _payload, _registration_payload


@pytest.fixture
def client_for():
    def create(repository: MemorySpotRepository) -> TestClient:
        app.dependency_overrides[get_spot_repository] = lambda: repository
        return TestClient(app)

    yield create
    app.dependency_overrides.pop(get_spot_repository, None)


def _spots_with(spot_id: int, **changes):
    return tuple(replace(spot, **changes) if spot.id == spot_id else spot for spot in MOCK_SPOTS)


@pytest.mark.parametrize(
    "weekly_windows",
    [{}, {"mon": None, "tue": None}],
    ids=["missing", "all-days-off"],
)
def test_publishing_a_new_spot_without_windows_fails(client_for, weekly_windows) -> None:
    repository = MemorySpotRepository(())
    with client_for(repository) as client:
        response = client.post("/api/spots", json=_payload() | {"weekly_windows": weekly_windows})
        owner_spots = client.get("/api/spots/owner")

    assert response.status_code == 422
    assert "At least one weekly window is required" in str(response.json()["detail"])
    assert owner_spots.json() == []


def test_publishing_a_new_spot_with_one_window_succeeds(client_for) -> None:
    payload = _payload() | {"weekly_windows": {"sat": {"from": "09:00", "to": "12:00"}}}
    with client_for(MemorySpotRepository(())) as client:
        response = client.post("/api/spots", json=payload)

    assert response.status_code == 201


def test_activating_a_spot_without_windows_fails(client_for) -> None:
    repository = MemorySpotRepository(
        _spots_with(1, availability=WeeklyAvailability(windows=()), status="paused")
    )
    with client_for(repository) as client:
        client.post("/api/spots/owner/registration/complete", json=_registration_payload())
        response = client.put("/api/spots/1/status", json={"status": "active"})
        paused = client.put("/api/spots/1/status", json={"status": "paused"})

    assert response.status_code == 422
    assert response.json() == {
        "detail": "A spot needs at least one weekly window before it can be published"
    }
    # Pausing is what the owner does instead, and it stays possible.
    assert paused.status_code == 200


def test_activating_a_spot_with_a_window_succeeds(client_for) -> None:
    repository = MemorySpotRepository(_spots_with(1, status="paused"))
    with client_for(repository) as client:
        client.post("/api/spots/owner/registration/complete", json=_registration_payload())
        response = client.put("/api/spots/1/status", json={"status": "active"})

    assert response.status_code == 200
    assert response.json()["status"] == "active"


def test_an_empty_weekly_schedule_is_rejected(client_for) -> None:
    repository = MemorySpotRepository()
    with client_for(repository) as client:
        before = client.get("/api/spots/1/availability").json()
        response = client.put("/api/spots/1/availability/weekly", json={"windows": []})
        after = client.get("/api/spots/1/availability").json()

    assert response.status_code == 422
    assert "At least one weekly window is required" in str(response.json()["detail"])
    assert after == before


def test_a_one_day_weekly_schedule_is_accepted(client_for) -> None:
    window = {"day": "wed", "from": "17:00", "to": "22:00"}
    with client_for(MemorySpotRepository()) as client:
        response = client.put("/api/spots/1/availability/weekly", json={"windows": [window]})

    assert response.status_code == 200


def test_confirmed_reservations_still_decide_a_one_day_schedule(client_for) -> None:
    # Monday 15 December 2098, 17:00 to 17:30 in Košice.
    booking = ConfirmedBooking(
        starts_at=datetime.fromisoformat("2098-12-15T17:00:00+01:00").astimezone(UTC),
        ends_at=datetime.fromisoformat("2098-12-15T17:30:00+01:00").astimezone(UTC),
    )
    repository = MemorySpotRepository(_spots_with(1, confirmed_bookings=(booking,)))
    with client_for(repository) as client:
        other_day = client.put(
            "/api/spots/1/availability/weekly",
            json={"windows": [{"day": "tue", "from": "17:00", "to": "22:00"}]},
        )
        booked_day = client.put(
            "/api/spots/1/availability/weekly",
            json={"windows": [{"day": "mon", "from": "17:00", "to": "22:00"}]},
        )

    assert other_day.status_code == 409
    assert "confirmed reservation" in other_day.json()["detail"]
    assert booked_day.status_code == 200
