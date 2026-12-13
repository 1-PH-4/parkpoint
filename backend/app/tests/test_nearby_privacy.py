import re

import pytest

from app.api.deps import get_spot_repository
from app.core.config import Settings, settings
from app.domain.geo import haversine_m
from app.mock.spots import MOCK_SPOTS, approximate_position
from app.repositories.spots import MemorySpotRepository
from app.tests.nearby_helpers import search_nearby


def test_public_positions_are_stable_approximations_and_private_fields_absent(
    nearby_client,
) -> None:
    first = search_nearby(nearby_client)
    second = search_nearby(nearby_client)

    assert first.status_code == second.status_code == 200
    assert first.json() == second.json()
    serialized = first.text
    assert len(MOCK_SPOTS) == 20
    assert all(not any(character.isdigit() for character in spot.name) for spot in MOCK_SPOTS)

    for spot in MOCK_SPOTS:
        for coordinate in (spot.latitude, spot.longitude):
            exact_number = re.escape(str(coordinate))
            assert re.search(rf"(?<![\d.]){exact_number}(?![\d.])", serialized) is None
        assert spot.address not in serialized
        assert spot.description not in serialized
        assert spot.entry_code not in serialized
        assert spot.photos

        fixture_offset = haversine_m(
            spot.latitude,
            spot.longitude,
            spot.approximate_latitude,
            spot.approximate_longitude,
        )
        assert 0 < fixture_offset <= 100

        if not spot.is_active:
            continue
        result = next(
            item
            for item in first.json()
            if item["id"] == spot.id
        )
        approximate_longitude, approximate_latitude = result["position"]
        response_offset = haversine_m(
            spot.latitude,
            spot.longitude,
            approximate_latitude,
            approximate_longitude,
        )
        assert 0 < response_offset <= 100


def test_approximation_is_random_and_not_derived_from_spot_id(monkeypatch) -> None:
    values = iter((1_000, 0, 5_000, 18_000))
    monkeypatch.setattr(
        "app.mock.spots.secrets.randbelow",
        lambda upper_bound: next(values),
    )

    first = approximate_position(48.7, 21.2)
    second = approximate_position(48.7, 21.2)

    assert first != second


@pytest.mark.parametrize(
    "invalid_params",
    [
        {"center_latitude": "90.1"},
        {"center_longitude": "180.1"},
        {"radius_m": "0"},
        {"radius_m": "50001"},
        {"end": "2098-12-15T18:00:00+01:00"},
        {
            "start": "2098-12-15T17:30:00",
            "end": "2098-12-15T18:00:00",
        },
        {
            "start": "2098-12-15T17:10:00+01:00",
            "end": "2098-12-15T18:00:00+01:00",
        },
        {
            "start": "2098-12-15T19:00:00+01:00",
            "end": "2098-12-15T18:00:00+01:00",
        },
        {"price_from": "2", "price_to": "1"},
        {"vehicle_height_cm": "0"},
        {"customer_latitude": "48.7"},
        {"customer_longitude": "21.26"},
        {"start": "2000-12-15T17:30:00+01:00", "end": "2000-12-15T18:00:00+01:00"},
        {
            "start": "0001-01-01T00:00:00+01:00",
            "end": "0001-01-01T00:30:00+01:00",
        },
        {
            "start": "9999-12-31T23:30:00-01:00",
            "end": "9999-12-31T23:59:00-01:00",
        },
        {"spot_type": "garage"},
        {"limit": "101"},
    ],
)
def test_invalid_search_parameters_return_422(
    nearby_client,
    invalid_params: dict[str, str],
) -> None:
    response = search_nearby(nearby_client, **invalid_params)

    assert response.status_code == 422
    assert response.json()["detail"]


def test_offsets_are_accepted_and_normalized_to_same_instant(nearby_client) -> None:
    first = search_nearby(
        nearby_client,
        start="2098-12-15T17:30:00+01:00",
        end="2098-12-15T18:00:00+01:00",
    )
    second = search_nearby(
        nearby_client,
        start="2098-12-15T22:15:00+05:45",
        end="2098-12-15T22:45:00+05:45",
    )

    assert first.status_code == second.status_code == 200
    assert first.json() == second.json()


def test_mock_repository_is_default_and_db_mode_is_explicitly_unimplemented(
    monkeypatch,
) -> None:
    default_settings = Settings(
        _env_file=None,
        DATABASE_URL="postgresql+asyncpg://test:test@localhost/test",
    )
    assert default_settings.DATA_SOURCE == "mock"

    monkeypatch.setattr(settings, "DATA_SOURCE", "mock")
    assert isinstance(get_spot_repository(), MemorySpotRepository)

    monkeypatch.setattr(settings, "DATA_SOURCE", "db")
    with pytest.raises(
        NotImplementedError,
        match="DATA_SOURCE=db is not implemented yet",
    ):
        get_spot_repository()
