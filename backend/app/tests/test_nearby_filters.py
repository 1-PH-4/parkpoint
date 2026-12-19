from app.domain.geo import haversine_m
from app.mock.spots import MOCK_SPOTS
from app.tests.nearby_helpers import search_nearby


def test_nearby_results_match_frontend_mock_shape_and_hide_paused_spots(
    nearby_client,
) -> None:
    response = search_nearby(nearby_client)

    assert response.status_code == 200
    items = response.json()
    assert items
    assert all(item["id"] != 12 for item in items)
    assert set(items[0]) == {
        "id",
        "name",
        "position",
        "price",
        "district",
        "spot_type",
        "entry_method",
        "max_vehicle_height_cm",
        "capacity",
        "provider_type",
        "availability",
        "weekly_windows",
        "photos",
    }
    assert items[0]["availability"].keys() == {"days", "from", "to", "windows"}
    assert all(spot["photos"] for spot in items)
    assert isinstance(items[0]["price"], float)
    assert len(items[0]["position"]) == 2
    assert len(items) == 19
    spot_one = next(spot for spot in items if spot["id"] == 1)
    assert spot_one["availability"]["windows"] == [
        {"day": "mon", "from": "17:00", "to": "18:00"},
        {"day": "tue", "from": "17:00", "to": "18:00"},
        {"day": "wed", "from": "17:00", "to": "18:00"},
    ]


def test_radius_filter_sorting_by_search_center_and_limit(nearby_client) -> None:
    spot = MOCK_SPOTS[0]
    center_latitude = spot.approximate_latitude
    center_longitude = spot.approximate_longitude

    response = search_nearby(
        nearby_client,
        center_latitude=str(center_latitude),
        center_longitude=str(center_longitude),
        radius_m="5000",
        limit="3",
    )

    assert response.status_code == 200
    items = response.json()
    assert 0 < len(items) <= 3
    distances = [
        haversine_m(
            center_latitude,
            center_longitude,
            MOCK_SPOTS[item["id"] - 1].approximate_latitude,
            MOCK_SPOTS[item["id"] - 1].approximate_longitude,
        )
        for item in items
    ]
    assert distances == sorted(distances)
    assert all(distance <= 5000 for distance in distances)


def test_price_range_is_inclusive(nearby_client) -> None:
    response = search_nearby(nearby_client, price_from="1.8", price_to="1.8")

    assert response.status_code == 200
    assert [item["id"] for item in response.json()] == [2]


def test_spot_type_filter(nearby_client) -> None:
    response = search_nearby(nearby_client, spot_type="outdoor")

    assert response.status_code == 200
    assert response.json()
    assert all(item["spot_type"] == "outdoor" for item in response.json())


def test_vehicle_height_filter_allows_unlimited_spots(nearby_client) -> None:
    response = search_nearby(nearby_client, vehicle_height_cm="190")

    assert response.status_code == 200
    spots = response.json()
    assert spots
    assert all(
        spot["max_vehicle_height_cm"] is None
        or spot["max_vehicle_height_cm"] >= 190
        for spot in spots
    )


def test_term_filter_uses_local_weekly_availability(nearby_client) -> None:
    response = search_nearby(
        nearby_client,
        start="2098-12-15T17:30:00+01:00",
        end="2098-12-15T18:00:00+01:00",
    )

    assert response.status_code == 200
    assert {item["id"] for item in response.json()} == {
        1,
        2,
        8,
        11,
        13,
        14,
        16,
    }


def test_combined_filters(nearby_client) -> None:
    response = search_nearby(
        nearby_client,
        price_from="0.7",
        price_to="1.5",
        spot_type="outdoor",
        vehicle_height_cm="190",
        start="2098-12-15T17:30:00+01:00",
        end="2098-12-15T18:00:00+01:00",
    )

    assert response.status_code == 200
    assert [item["id"] for item in response.json()] == [8, 11]


def test_nearby_endpoint_is_documented_in_openapi(nearby_client) -> None:
    docs_response = nearby_client.get("/docs")
    response = nearby_client.get("/openapi.json")

    assert docs_response.status_code == 200
    assert response.status_code == 200
    paths = response.json()["paths"]
    assert {
        "/api/spots/nearby",
        "/api/spots/{spot_id}/availability",
        "/api/spots/{spot_id}/availability/weekly",
        "/api/spots/{spot_id}/availability/one-off-windows",
        "/api/spots/{spot_id}/availability/one-off-windows/{window_date}",
        "/api/spots/{spot_id}/availability/blocks/{window_date}",
    }.issubset(paths)
