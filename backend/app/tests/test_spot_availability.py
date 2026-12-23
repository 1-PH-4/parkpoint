from dataclasses import replace
from datetime import UTC, datetime, time

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.domain.spot import (
    ConfirmedBooking,
    DayAvailability,
    WeeklyAvailability,
)
from app.main import app
from app.mock.spots import MOCK_SPOTS
from app.repositories.spots import MemorySpotRepository
from app.tests.nearby_helpers import search_nearby


@pytest.fixture
def availability_client():
    repository = MemorySpotRepository(MOCK_SPOTS)
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)


def test_calendar_one_off_window_changes_nearby_availability(
    availability_client,
) -> None:
    client = availability_client
    payload = {"date": "2098-12-20", "from": "09:00", "to": "10:00"}

    created = client.post(
        "/api/spots/1/availability/one-off-windows",
        json=payload,
    )
    assert created.status_code == 201
    assert created.json()["one_off_windows"] == [payload]

    available = search_nearby(
        client,
        start="2098-12-20T09:00:00+01:00",
        end="2098-12-20T09:30:00+01:00",
    )
    assert 1 in {spot["id"] for spot in available.json()}

    removed = client.delete(
        "/api/spots/1/availability/one-off-windows/2098-12-20",
    )
    assert removed.status_code == 204
    unavailable = search_nearby(
        client,
        start="2098-12-20T09:00:00+01:00",
        end="2098-12-20T09:30:00+01:00",
    )
    assert 1 not in {spot["id"] for spot in unavailable.json()}


def test_blocking_and_reactivating_weekly_window_changes_search(
    availability_client,
) -> None:
    client = availability_client
    params = {
        "start": "2098-12-15T17:00:00+01:00",
        "end": "2098-12-15T17:30:00+01:00",
    }

    assert 1 in {
        spot["id"] for spot in search_nearby(client, **params).json()
    }
    blocked = client.put("/api/spots/1/availability/blocks/2098-12-15")
    assert blocked.status_code == 200
    assert blocked.json()["blocked_dates"] == ["2098-12-15"]
    assert 1 not in {
        spot["id"] for spot in search_nearby(client, **params).json()
    }

    reactivated = client.delete("/api/spots/1/availability/blocks/2098-12-15")
    assert reactivated.status_code == 200
    assert 1 in {
        spot["id"] for spot in search_nearby(client, **params).json()
    }


def test_weekly_schedule_response_matches_frontend_booking_shape(
    availability_client,
) -> None:
    response = availability_client.get("/api/spots/nearby", params={
        "center_latitude": 48.7164,
        "center_longitude": 21.2611,
        "radius_m": 50_000,
        "limit": 100,
    })

    assert response.status_code == 200
    spot = next(item for item in response.json() if item["id"] == 1)
    assert spot["weekly_windows"] == {
        "mon": {"from": "17:00", "to": "18:00"},
        "tue": {"from": "17:00", "to": "19:00"},
        "wed": {"from": "17:00", "to": "02:00"},
        "thu": None,
        "fri": None,
        "sat": None,
        "sun": None,
    }


def test_weekly_windows_keep_different_times_for_each_day(availability_client) -> None:
    repository = MemorySpotRepository(
        tuple(
            replace(
                spot,
                availability=WeeklyAvailability(
                    windows=(
                        DayAvailability(
                            "mon",
                            time(17),
                            time(18),
                        ),
                        DayAvailability(
                            "tue",
                            time(9),
                            time(10),
                        ),
                    ),
                ),
            )
            if spot.id == 1
            else spot
            for spot in MOCK_SPOTS
        )
    )
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            response = client.get(
                "/api/spots/nearby",
                params={
                    "center_latitude": 48.7164,
                    "center_longitude": 21.2611,
                    "radius_m": 50_000,
                    "limit": 100,
                },
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    spot = next(item for item in response.json() if item["id"] == 1)
    assert spot["weekly_windows"]["mon"] == {"from": "17:00", "to": "18:00"}
    assert spot["weekly_windows"]["tue"] == {"from": "09:00", "to": "10:00"}
    assert spot["weekly_windows"]["wed"] is None


def test_overnight_weekly_window_is_available_only_after_its_start_day(
    availability_client,
) -> None:
    spot = next(item for item in MOCK_SPOTS if item.id == 1)
    overnight = replace(
        spot,
        availability=WeeklyAvailability(
            windows=(DayAvailability("mon", time(17), time(2)),),
        ),
    )
    repository = MemorySpotRepository(
        tuple(overnight if item.id == 1 else item for item in MOCK_SPOTS)
    )
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            monday_early = search_nearby(
                client,
                start="2098-12-15T01:00:00+01:00",
                end="2098-12-15T01:30:00+01:00",
            )
            tuesday_early = search_nearby(
                client,
                start="2098-12-16T01:00:00+01:00",
                end="2098-12-16T01:30:00+01:00",
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert 1 not in {item["id"] for item in monday_early.json()}
    assert 1 in {item["id"] for item in tuesday_early.json()}


def test_calendar_refuses_blocking_confirmed_reservation(availability_client) -> None:
    booking = ConfirmedBooking(
        starts_at=datetime.fromisoformat("2098-12-15T17:00:00+01:00").astimezone(UTC),
        ends_at=datetime.fromisoformat("2098-12-15T17:30:00+01:00").astimezone(UTC),
    )
    repository = MemorySpotRepository(
        tuple(
            replace(item, confirmed_bookings=(booking,)) if item.id == 1 else item
            for item in MOCK_SPOTS
        )
    )
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            response = client.put(
                "/api/spots/1/availability/blocks/2098-12-15",
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert response.status_code == 409
    assert "confirmed reservation" in response.json()["detail"]


def test_weekly_schedule_cannot_remove_hours_from_confirmed_booking(
    availability_client,
) -> None:
    booking = ConfirmedBooking(
        starts_at=datetime.fromisoformat("2098-12-15T17:00:00+01:00").astimezone(UTC),
        ends_at=datetime.fromisoformat("2098-12-15T17:30:00+01:00").astimezone(UTC),
    )
    repository = MemorySpotRepository(
        tuple(
            replace(item, confirmed_bookings=(booking,)) if item.id == 1 else item
            for item in MOCK_SPOTS
        )
    )
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            response = client.put(
                "/api/spots/1/availability/weekly",
                json={
                    "windows": [
                        {"day": "tue", "from": "09:00", "to": "10:00"},
                    ],
                },
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert response.status_code == 409
    assert "confirmed reservation" in response.json()["detail"]


@pytest.mark.parametrize(
    "payload",
    [
        {
            "windows": [
                {"day": "mon", "from": "17:00", "to": "18:00"},
                {"day": "mon", "from": "19:00", "to": "20:00"},
            ],
        },
        {"windows": [{"day": "mon", "from": "17:10", "to": "18:00"}]},
    ],
)
def test_weekly_schedule_rejects_duplicate_days_and_non_half_hour_times(
    availability_client,
    payload: dict,
) -> None:
    response = availability_client.put(
        "/api/spots/1/availability/weekly",
        json=payload,
    )

    assert response.status_code == 422
