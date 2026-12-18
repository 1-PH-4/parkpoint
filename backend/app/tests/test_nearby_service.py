from dataclasses import replace
from datetime import UTC, datetime, time

import pytest

from app.domain.spot import DayAvailability, WeeklyAvailability
from app.mock.spots import MOCK_SPOTS
from app.repositories.spots import MemorySpotRepository
from app.schemas.nearby import NearbySpotQuery
from app.schemas.spot import SpotPublic
from app.services.nearby_spots import is_spot_available, search_nearby_spots


def _query(**values) -> NearbySpotQuery:
    defaults = {
        "center_latitude": 48.7164,
        "center_longitude": 21.2611,
        "radius_m": 50_000,
    }
    return NearbySpotQuery(**(defaults | values))


def _utc(value: str) -> datetime:
    return datetime.fromisoformat(value).replace(tzinfo=UTC)


@pytest.mark.parametrize(
    ("spot_id", "start", "end", "expected"),
    [
        (1, "2026-12-14T09:00:00+01:00", "2026-12-14T10:00:00+01:00", False),
        (5, "2026-12-14T22:00:00+01:00", "2026-12-15T06:00:00+01:00", True),
        (3, "2026-12-14T08:00:00+01:00", "2026-12-14T09:00:00+01:00", False),
    ],
)
def test_weekly_availability_and_confirmed_capacity(
    spot_id: int,
    start: str,
    end: str,
    expected: bool,
) -> None:
    spot = next(spot for spot in MOCK_SPOTS if spot.id == spot_id)

    assert is_spot_available(spot, datetime.fromisoformat(start), datetime.fromisoformat(end)) is expected


@pytest.mark.parametrize(
    ("start", "end"),
    [
        ("2026-03-29T00:30:00+00:00", "2026-03-29T01:30:00+00:00"),
        ("2026-10-25T00:30:00+00:00", "2026-10-25T01:30:00+00:00"),
    ],
)
def test_availability_handles_daylight_saving_changes(
    start: str,
    end: str,
) -> None:
    spot = next(spot for spot in MOCK_SPOTS if spot.id == 14)

    assert is_spot_available(spot, _utc(start), _utc(end))


def test_availability_uses_a_separate_window_for_each_weekday() -> None:
    spot = next(spot for spot in MOCK_SPOTS if spot.id == 1)
    spot = replace(
        spot,
        availability=WeeklyAvailability(
            windows=(
                DayAvailability("mon", time(17), time(18)),
                DayAvailability("tue", time(9), time(10)),
            ),
        ),
    )

    assert is_spot_available(
        spot,
        datetime.fromisoformat("2098-12-15T17:00:00+01:00"),
        datetime.fromisoformat("2098-12-15T18:00:00+01:00"),
    )
    assert is_spot_available(
        spot,
        datetime.fromisoformat("2098-12-16T09:00:00+01:00"),
        datetime.fromisoformat("2098-12-16T10:00:00+01:00"),
    )
    assert not is_spot_available(
        spot,
        datetime.fromisoformat("2098-12-16T17:00:00+01:00"),
        datetime.fromisoformat("2098-12-16T18:00:00+01:00"),
    )


def test_public_availability_does_not_flatten_different_weekday_windows() -> None:
    spot = next(spot for spot in MOCK_SPOTS if spot.id == 1)
    spot = replace(
        spot,
        availability=WeeklyAvailability(
            windows=(
                DayAvailability("mon", time(17), time(18)),
                DayAvailability("tue", time(9), time(10)),
            ),
        ),
    )

    availability = SpotPublic.from_domain(spot).availability

    assert availability.from_time is None
    assert availability.to_time is None
    assert [(window.day, window.from_time, window.to_time) for window in availability.windows] == [
        ("mon", "17:00", "18:00"),
        ("tue", "09:00", "10:00"),
    ]


@pytest.mark.anyio
async def test_search_sorts_by_approximate_distance_then_id_and_applies_limit() -> None:
    center_spot = next(spot for spot in MOCK_SPOTS if spot.id == 1)
    duplicate_position = replace(
        center_spot,
        id=100,
        latitude=center_spot.latitude + 0.001,
        longitude=center_spot.longitude + 0.001,
        approximate_latitude=center_spot.approximate_latitude,
        approximate_longitude=center_spot.approximate_longitude,
    )
    repository = MemorySpotRepository((center_spot, duplicate_position))

    results = await search_nearby_spots(
        repository,
        _query(
            center_latitude=center_spot.approximate_latitude,
            center_longitude=center_spot.approximate_longitude,
            radius_m=100,
            limit=1,
        ),
    )

    assert [result.id for result in results] == [1]


@pytest.mark.anyio
async def test_search_recenters_results_on_requested_address() -> None:
    repository = MemorySpotRepository(MOCK_SPOTS)
    nearest_ids = []

    for spot in (MOCK_SPOTS[0], MOCK_SPOTS[2]):
        results = await search_nearby_spots(
            repository,
            _query(
                center_latitude=spot.approximate_latitude,
                center_longitude=spot.approximate_longitude,
                radius_m=1_000,
                limit=1,
            ),
        )
        nearest_ids.append(results[0].id)

    assert nearest_ids == [1, 3]
