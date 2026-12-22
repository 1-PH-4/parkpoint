from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import replace
from datetime import UTC, date, datetime, time, timedelta

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.domain.spot import (
    ConfirmedBooking,
    DayAvailability,
    OneOffAvailability,
    WeeklyAvailability,
)
from app.main import app
from app.mock.spots import MOCK_SPOTS
from app.repositories.spots import MemorySpotRepository
from app.services.availability_rules import window_bounds
from app.tests.nearby_helpers import search_nearby

# 2098-12-15 is a Monday, 2098-12-16 a Tuesday (winter time, +01:00).
SPOT_ID = 3
MIDNIGHT = time(0)
ALL_DAY_MONDAY = WeeklyAvailability(windows=(DayAvailability("mon", MIDNIGHT, MIDNIGHT),))
OVERNIGHT_MONDAY = WeeklyAvailability(windows=(DayAvailability("mon", time(22), time(2)),))
NO_WINDOWS = WeeklyAvailability(windows=())


def _booking(start: str, end: str) -> ConfirmedBooking:
    return ConfirmedBooking(
        starts_at=datetime.fromisoformat(start).astimezone(UTC),
        ends_at=datetime.fromisoformat(end).astimezone(UTC),
    )


@contextmanager
def _client(**changes) -> Iterator[TestClient]:
    changes.setdefault("confirmed_bookings", ())
    repository = MemorySpotRepository(
        tuple(replace(spot, **changes) if spot.id == SPOT_ID else spot for spot in MOCK_SPOTS)
    )
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)


def _found(client: TestClient, start: str, end: str) -> bool:
    response = search_nearby(client, start=start, end=end)
    assert response.status_code == 200
    return SPOT_ID in {spot["id"] for spot in response.json()}


def _reserve(client: TestClient, start: str, end: str, attempt: str) -> int:
    return client.post(
        "/api/reservations",
        json={
            "spot_id": SPOT_ID,
            "starts_at": start,
            "ends_at": end,
            "vehicle_plate": "KE 123 AB",
            "attempt_id": attempt,
        },
    ).status_code


def test_window_bounds_all_day_is_the_whole_calendar_day() -> None:
    starts_at, ends_at = window_bounds(date(2098, 12, 15), MIDNIGHT, MIDNIGHT)
    assert ends_at - starts_at == timedelta(hours=24)
    assert starts_at == datetime.fromisoformat("2098-12-15T00:00:00+01:00")

    overnight = window_bounds(date(2098, 12, 15), time(22), time(2))
    assert overnight[1] - overnight[0] == timedelta(hours=4)
    same_day = window_bounds(date(2098, 12, 15), time(9), time(10))
    assert same_day[1] - same_day[0] == timedelta(hours=1)


@pytest.mark.parametrize(("start", "end", "status"), [("00:00", "00:00", 200), ("09:00", "09:00", 422)])
def test_weekly_schedule_accepts_only_midnight_as_equal_times(start, end, status) -> None:
    with _client() as client:
        response = client.put(
            f"/api/spots/{SPOT_ID}/availability/weekly",
            json={"windows": [{"day": "mon", "from": start, "to": end}]},
        )
    assert response.status_code == status
    if status == 200:
        assert response.json()["weekly_windows"]["mon"] == {"from": "00:00", "to": "00:00"}


@pytest.mark.parametrize(("start", "end", "status"), [("00:00", "00:00", 201), ("09:00", "09:00", 422)])
def test_one_off_window_accepts_only_midnight_as_equal_times(start, end, status) -> None:
    payload = {"date": "2098-12-16", "from": start, "to": end}
    with _client(availability=NO_WINDOWS) as client:
        response = client.post(f"/api/spots/{SPOT_ID}/availability/one-off-windows", json=payload)
    assert response.status_code == status
    if status == 201:
        assert response.json()["one_off_windows"] == [payload]


def test_all_day_weekly_window_is_public_and_bookable_for_its_day_only() -> None:
    with _client(availability=ALL_DAY_MONDAY) as client:
        public = next(
            spot for spot in search_nearby(client).json() if spot["id"] == SPOT_ID
        )
        assert public["weekly_windows"]["mon"] == {"from": "00:00", "to": "00:00"}
        assert public["availability"]["windows"] == [{"day": "mon", "from": "00:00", "to": "00:00"}]

        assert _found(client, "2098-12-15T00:00:00+01:00", "2098-12-15T00:30:00+01:00")
        assert _found(client, "2098-12-15T12:00:00+01:00", "2098-12-15T12:30:00+01:00")
        assert _found(client, "2098-12-15T23:30:00+01:00", "2098-12-16T00:00:00+01:00")
        assert not _found(client, "2098-12-16T00:00:00+01:00", "2098-12-16T00:30:00+01:00")
        assert not _found(client, "2098-12-14T23:30:00+01:00", "2098-12-15T00:30:00+01:00")

        assert _reserve(client, "2098-12-15T23:00:00+01:00", "2098-12-15T23:30:00+01:00", "a") == 201
        assert _reserve(client, "2098-12-16T00:00:00+01:00", "2098-12-16T00:30:00+01:00", "b") == 409
        assert _reserve(client, "2098-12-15T23:30:00+01:00", "2098-12-16T00:30:00+01:00", "c") == 409


def test_whole_day_booking_fits_an_all_day_window() -> None:
    with _client(availability=ALL_DAY_MONDAY) as client:
        assert _reserve(client, "2098-12-15T00:00:00+01:00", "2098-12-16T00:00:00+01:00", "a") == 201


def test_all_day_weekly_window_with_reservation_cannot_be_blocked() -> None:
    booking = _booking("2098-12-15T23:00:00+01:00", "2098-12-15T23:30:00+01:00")
    with _client(availability=ALL_DAY_MONDAY, confirmed_bookings=(booking,)) as client:
        blocked = client.put(f"/api/spots/{SPOT_ID}/availability/blocks/2098-12-15")
        shrunk = client.put(
            f"/api/spots/{SPOT_ID}/availability/weekly",
            json={"windows": [{"day": "mon", "from": "09:00", "to": "10:00"}]},
        )
    assert blocked.status_code == 409
    assert "confirmed reservation" in blocked.json()["detail"]
    assert shrunk.status_code == 409


def test_all_day_one_off_window_with_reservation_cannot_be_removed() -> None:
    window = OneOffAvailability(date(2098, 12, 16), MIDNIGHT, MIDNIGHT)
    booking = _booking("2098-12-16T20:00:00+01:00", "2098-12-16T20:30:00+01:00")
    with _client(
        availability=NO_WINDOWS,
        one_off_windows=(window,),
        confirmed_bookings=(booking,),
    ) as client:
        response = client.delete(f"/api/spots/{SPOT_ID}/availability/one-off-windows/2098-12-16")
    assert response.status_code == 409
    assert "confirmed reservation" in response.json()["detail"]


def test_all_day_one_off_window_cannot_overlap_reservation_or_other_window() -> None:
    payload = {"date": "2098-12-16", "from": "00:00", "to": "00:00"}
    booking = _booking("2098-12-16T20:00:00+01:00", "2098-12-16T20:30:00+01:00")
    with _client(availability=NO_WINDOWS, confirmed_bookings=(booking,)) as client:
        over_booking = client.post(f"/api/spots/{SPOT_ID}/availability/one-off-windows", json=payload)
    overnight = OneOffAvailability(date(2098, 12, 15), time(22), time(2))
    with _client(availability=NO_WINDOWS, one_off_windows=(overnight,)) as client:
        over_window = client.post(f"/api/spots/{SPOT_ID}/availability/one-off-windows", json=payload)

    assert over_booking.status_code == 409
    assert "confirmed reservation" in over_booking.json()["detail"]
    assert over_window.status_code == 409
    assert over_window.json()["detail"] == "One-off windows cannot overlap"


def test_overnight_window_still_ends_the_next_day() -> None:
    with _client(availability=OVERNIGHT_MONDAY) as client:
        assert _found(client, "2098-12-15T22:00:00+01:00", "2098-12-15T22:30:00+01:00")
        assert _found(client, "2098-12-16T01:00:00+01:00", "2098-12-16T02:00:00+01:00")
        assert not _found(client, "2098-12-15T01:00:00+01:00", "2098-12-15T01:30:00+01:00")
        assert not _found(client, "2098-12-16T02:00:00+01:00", "2098-12-16T02:30:00+01:00")

    tail_booking = _booking("2098-12-16T01:00:00+01:00", "2098-12-16T01:30:00+01:00")
    with _client(availability=OVERNIGHT_MONDAY, confirmed_bookings=(tail_booking,)) as client:
        blocked = client.put(f"/api/spots/{SPOT_ID}/availability/blocks/2098-12-15")
    assert blocked.status_code == 409
