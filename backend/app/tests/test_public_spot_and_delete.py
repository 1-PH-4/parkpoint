import pytest

from app.repositories.spots import DEMO_CUSTOMER_ID, MemorySpotRepository
from app.tests.nearby_helpers import search_nearby
from app.tests.owner_helpers import client_for, repository_with, reservation
from app.tests.test_spot_creation import _payload, _registration_payload


def test_public_spot_matches_the_nearby_result() -> None:
    with client_for(repository_with()) as client:
        detail = client.get("/api/spots/1")
        nearby = search_nearby(client)

    assert detail.status_code == 200
    assert detail.json() == next(spot for spot in nearby.json() if spot["id"] == 1)
    assert detail.json()["city"] == "Košice"
    for private_field in ("address", "description", "entry_code"):
        assert private_field not in detail.json()


def test_public_spot_is_404_for_unknown_or_paused_and_keeps_other_routes() -> None:
    with client_for(repository_with()) as client:
        unknown = client.get("/api/spots/99999")
        paused = client.get("/api/spots/12")
        not_a_number = client.get("/api/spots/abc")
        owner = client.get("/api/spots/owner")
        nearby = search_nearby(client)

    assert unknown.status_code == 404
    assert paused.status_code == 404
    assert not_a_number.status_code == 422
    assert owner.status_code == 200
    assert nearby.status_code == 200


def test_deleted_spot_disappears_everywhere() -> None:
    with client_for(repository_with()) as client:
        deleted = client.delete("/api/spots/6")
        owner_ids = [spot["id"] for spot in client.get("/api/spots/owner").json()]
        public = client.get("/api/spots/6")
        nearby_ids = {spot["id"] for spot in search_nearby(client).json()}
        calendar = client.get("/api/spots/6/availability")
        edit = client.patch("/api/spots/6", json={"price": 1.0})
        again = client.delete("/api/spots/6")

    assert deleted.status_code == 204
    assert 6 not in owner_ids
    assert public.status_code == 404
    assert 6 not in nearby_ids
    assert calendar.status_code == 404
    assert edit.status_code == 404
    assert again.status_code == 404


def test_spot_with_upcoming_reservation_cannot_be_deleted() -> None:
    upcoming = reservation(1, 1, "2098-12-15T17:00:00+01:00", "2098-12-15T18:00:00+01:00")
    with client_for(repository_with(upcoming)) as client:
        response = client.delete("/api/spots/1")
        owner_ids = [spot["id"] for spot in client.get("/api/spots/owner").json()]

    assert response.status_code == 409
    assert "reservation" in response.json()["detail"]
    assert 1 in owner_ids


def test_cancelled_upcoming_reservation_does_not_block_delete() -> None:
    cancelled = reservation(
        1, 6, "2098-12-15T09:00:00+01:00", "2098-12-15T10:00:00+01:00", state="cancelled"
    )
    with client_for(repository_with(cancelled)) as client:
        response = client.delete("/api/spots/6")

    assert response.status_code == 204


def test_past_reservation_keeps_its_deleted_spot() -> None:
    past = reservation(
        1, 6, "2026-01-12T09:00:00+01:00", "2026-01-12T10:00:00+01:00", customer_id=DEMO_CUSTOMER_ID
    )
    with client_for(repository_with(past)) as client:
        deleted = client.delete("/api/spots/6")
        customer_view = client.get("/api/reservations/1")
        owner_view = client.get("/api/owner/overview")

    assert deleted.status_code == 204
    assert customer_view.status_code == 200
    assert customer_view.json()["spot_name"] == "Miesto v Ťahanovciach"
    assert [item["id"] for item in owner_view.json()["reservations"]] == [1]


def test_delete_is_404_for_a_spot_the_owner_does_not_list() -> None:
    with client_for(repository_with()) as client:
        response = client.delete("/api/spots/3")
    assert response.status_code == 404


def test_public_spot_sends_its_own_city() -> None:
    with client_for(repository_with()) as client:
        response = client.get("/api/spots/11")
    assert response.status_code == 200
    assert response.json()["city"] == "Margecany"


@pytest.mark.parametrize(
    ("city", "expected"),
    [("Margecany", "Margecany"), ("", None), (None, None), ("missing", None)],
)
def test_created_spot_keeps_the_city_it_was_sent(city, expected) -> None:
    payload = _payload()
    if city == "missing":
        del payload["city"]
    else:
        payload["city"] = city
    with client_for(MemorySpotRepository(())) as client:
        client.post("/api/spots/owner/registration/complete", json=_registration_payload())
        created = client.post("/api/spots", json=payload)
        public = client.get(f"/api/spots/{created.json()['id']}")

    assert created.status_code == 201
    assert created.json()["city"] == expected
    assert created.json()["address"] == "Trieda SNP 12"
    assert public.json()["city"] == expected


def test_city_longer_than_100_characters_is_rejected() -> None:
    with client_for(MemorySpotRepository(())) as client:
        response = client.post("/api/spots", json=_payload() | {"city": "x" * 101})
    assert response.status_code == 422


def test_deleted_spot_cannot_be_booked_so_no_one_new_gets_its_secrets() -> None:
    with client_for(repository_with()) as client:
        assert client.delete("/api/spots/6").status_code == 204
        booking = client.post(
            "/api/reservations",
            json={
                "spot_id": 6,
                "starts_at": "2098-12-15T09:00:00+01:00",
                "ends_at": "2098-12-15T10:00:00+01:00",
                "vehicle_plate": "KE 123 AB",
                "attempt_id": "after-delete",
            },
        )
        reservations = client.get("/api/reservations").json()

    assert booking.status_code == 409
    assert "address" not in booking.json()
    assert all(item["spot_id"] != 6 for item in reservations)

