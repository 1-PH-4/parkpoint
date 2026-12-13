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
    assert all(item["spot"]["id"] != 12 for item in items)
    assert set(items[0]["spot"]) == {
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
        "photos",
    }
    assert items[0]["distance_m"] is None
    assert items[0]["spot"]["availability"].keys() == {"days", "from", "to"}
    assert isinstance(items[0]["spot"]["price"], float)
    assert len(items[0]["spot"]["position"]) == 2
    assert len(items) == 11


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
            MOCK_SPOTS[item["spot"]["id"] - 1].approximate_latitude,
            MOCK_SPOTS[item["spot"]["id"] - 1].approximate_longitude,
        )
        for item in items
    ]
    assert distances == sorted(distances)
    assert all(distance <= 5000 for distance in distances)


def test_price_range_is_inclusive(nearby_client) -> None:
    response = search_nearby(nearby_client, price_from="1.8", price_to="1.8")

    assert response.status_code == 200
    assert [item["spot"]["id"] for item in response.json()] == [2]


def test_spot_type_filter(nearby_client) -> None:
    response = search_nearby(nearby_client, spot_type="outdoor")

    assert response.status_code == 200
    assert response.json()
    assert all(item["spot"]["spot_type"] == "outdoor" for item in response.json())


def test_vehicle_height_filter_allows_unlimited_spots(nearby_client) -> None:
    response = search_nearby(nearby_client, vehicle_height_cm="190")

    assert response.status_code == 200
    spots = [item["spot"] for item in response.json()]
    assert spots
    assert all(
        spot["max_vehicle_height_cm"] is None
        or spot["max_vehicle_height_cm"] >= 190
        for spot in spots
    )


def test_term_filter_uses_local_weekly_availability(nearby_client) -> None:
    response = search_nearby(
        nearby_client,
        start="2026-12-14T18:00:00+01:00",
        end="2026-12-14T18:30:00+01:00",
    )

    assert response.status_code == 200
    assert {item["spot"]["id"] for item in response.json()} == {
        1,
        2,
        5,
        8,
        9,
        11,
    }


def test_combined_filters(nearby_client) -> None:
    response = search_nearby(
        nearby_client,
        price_from="0.7",
        price_to="1.5",
        spot_type="outdoor",
        vehicle_height_cm="190",
        start="2026-12-14T18:00:00+01:00",
        end="2026-12-14T18:30:00+01:00",
    )

    assert response.status_code == 200
    assert [item["spot"]["id"] for item in response.json()] == [8]


def test_customer_distance_is_rounded_and_does_not_change_sort_order(
    nearby_client,
) -> None:
    center = {"center_latitude": "48.7164", "center_longitude": "21.2611"}
    without_customer = search_nearby(nearby_client, **center)
    with_customer = search_nearby(
        nearby_client,
        **center,
        customer_latitude="48.754",
        customer_longitude="21.2985",
    )

    assert without_customer.status_code == with_customer.status_code == 200
    without_items = without_customer.json()
    with_items = with_customer.json()
    assert [item["spot"]["id"] for item in without_items] == [
        item["spot"]["id"] for item in with_items
    ]
    assert all(
        isinstance(item["distance_m"], int) and item["distance_m"] % 10 == 0
        for item in with_items
    )
    assert all(item["distance_m"] is None for item in without_items)


def test_nearby_endpoint_is_documented_in_openapi(nearby_client) -> None:
    response = nearby_client.get("/openapi.json")

    assert response.status_code == 200
    assert "/api/spots/nearby" in response.json()["paths"]
