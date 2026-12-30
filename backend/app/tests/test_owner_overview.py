from datetime import UTC, datetime

import pytest

from app.mock.reservations import demo_owner_reservations
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS
from app.repositories.spots import MemorySpotRepository
from app.schemas.reservation import ReservationCreate
from app.services.availability_rules import interval_is_scheduled
from app.services.owner_reservations import get_owner_overview
from app.services.reservations import create_reservation
from app.tests.owner_helpers import client_for, repository_with, reservation

# 2098-12-15 is a Monday; "now" is Wednesday 2098-12-17 12:00 in Košice.
NOW = datetime.fromisoformat("2098-12-17T12:00:00+01:00")


def _sample_repository() -> MemorySpotRepository:
    return repository_with(
        reservation(1, 1, "2098-11-30T17:00:00+01:00", "2098-11-30T18:00:00+01:00"),  # last month
        reservation(2, 1, "2098-12-08T17:00:00+01:00", "2098-12-08T18:00:00+01:00"),  # month, not week
        reservation(3, 6, "2098-12-12T09:00:00+01:00", "2098-12-12T10:00:00+01:00", earnings=0.6),
        reservation(4, 1, "2098-12-15T17:00:00+01:00", "2098-12-15T18:00:00+01:00", customer_id=3),
        reservation(5, 6, "2098-12-17T09:00:00+01:00", "2098-12-17T10:00:00+01:00", earnings=0.6),
        reservation(6, 1, "2098-12-16T17:00:00+01:00", "2098-12-16T18:00:00+01:00", earnings=5, state="cancelled"),
        reservation(7, 3, "2098-12-17T08:00:00+01:00", "2098-12-17T09:00:00+01:00", earnings=9),  # not the owner's
        reservation(8, 1, "2098-12-20T17:00:00+01:00", "2098-12-20T18:00:00+01:00"),  # after today
    )


@pytest.mark.anyio
async def test_income_sums_confirmed_owner_reservations_by_kosice_day() -> None:
    overview = await get_owner_overview(_sample_repository(), now=NOW)

    assert [(day.date.isoformat(), day.amount) for day in overview.income.days] == [
        ("2098-12-11", 0.0),
        ("2098-12-12", 0.6),
        ("2098-12-13", 0.0),
        ("2098-12-14", 0.0),
        ("2098-12-15", 2.5),
        ("2098-12-16", 0.0),
        ("2098-12-17", 0.6),
    ]
    assert overview.income.week_total == 3.1
    assert overview.income.month_total == 6.2


@pytest.mark.anyio
async def test_overview_lists_owner_reservations_without_cancelled_ones() -> None:
    overview = await get_owner_overview(_sample_repository(), now=NOW)

    assert [item.id for item in overview.reservations] == [1, 2, 3, 4, 5, 8]


def test_overview_route_matches_frontend_mock_shape() -> None:
    with client_for(_sample_repository()) as client:
        response = client.get("/api/owner/overview")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"income", "reservations"}
    assert set(body["income"]) == {"days", "week_total", "month_total"}
    assert len(body["income"]["days"]) == 7
    item = next(row for row in body["reservations"] if row["id"] == 4)
    assert item == {
        "id": 4,
        "spot_id": 1,
        "starts_at": "2098-12-15T17:00:00+01:00",
        "ends_at": "2098-12-15T18:00:00+01:00",
        "earnings": 2.5,
        "vehicle": {"name": None, "plate": "KE 412 BC", "color": None, "photo": None},
        "customer": {
            "first_name": "Jana",
            "last_initial": "H",
            "avatar_color": "burgundy",
            "phone": "+421 900 234 567",
        },
        "spot_name": "Parkovanie pri Hlavnej",
        "address": "Hlavná 41",
        "district": "Staré Mesto",
        "city": "Košice",
        "photos": item["photos"],
    }
    assert item["photos"]


def test_spot_reservations_lists_confirmed_ones_of_that_spot() -> None:
    with client_for(_sample_repository()) as client:
        response = client.get("/api/spots/6/reservations")
        not_owner = client.get("/api/spots/3/reservations")
        missing = client.get("/api/spots/99999/reservations")

    assert response.status_code == 200
    assert response.json() == [
        {"starts_at": "2098-12-12T09:00:00+01:00", "ends_at": "2098-12-12T10:00:00+01:00", "plate": "KE 412 BC"},
        {"starts_at": "2098-12-17T09:00:00+01:00", "ends_at": "2098-12-17T10:00:00+01:00", "plate": "KE 412 BC"},
    ]
    assert not_owner.status_code == 404
    assert missing.status_code == 404


@pytest.mark.anyio
async def test_new_reservation_stores_the_owner_share_at_booking() -> None:
    repository = MemorySpotRepository(MOCK_SPOTS)
    payload = ReservationCreate(
        spot_id=1,
        starts_at=datetime.fromisoformat("2098-12-15T17:00:00+01:00"),
        ends_at=datetime.fromisoformat("2098-12-15T18:00:00+01:00"),
        vehicle_plate="KE 123 AB",
        attempt_id="owner-share",
    )
    created = await create_reservation(repository, payload, now=NOW.replace(day=1))
    overview = await get_owner_overview(repository, now=NOW)

    assert created.amount == 2.8
    assert [item.earnings for item in overview.reservations] == [2.5]
    assert overview.income.week_total == 2.5


@pytest.mark.parametrize("now", ["2026-12-22T09:00:00+01:00", "2027-03-01T00:30:00+01:00"])
def test_demo_reservations_fit_the_owner_schedule(now: str) -> None:
    reservations = demo_owner_reservations(MOCK_SPOTS, MOCK_OWNER_SPOT_IDS, datetime.fromisoformat(now))
    spots = {spot.id: spot for spot in MOCK_SPOTS}

    assert reservations
    assert len({item.id for item in reservations}) == len(reservations)
    assert {item.spot_id for item in reservations} <= set(MOCK_OWNER_SPOT_IDS)
    assert any(item.starts_at < datetime.fromisoformat(now).astimezone(UTC) for item in reservations)
    assert any(item.starts_at > datetime.fromisoformat(now).astimezone(UTC) for item in reservations)
    assert all(
        interval_is_scheduled(spots[item.spot_id], item.starts_at, item.ends_at)
        for item in reservations
    )
    assert all(item.customer_id != 1 for item in reservations)


@pytest.mark.anyio
async def test_customer_phone_is_hidden_30_days_after_the_end() -> None:
    repository = repository_with(
        reservation(1, 1, "2098-11-10T17:00:00+01:00", "2098-11-10T18:00:00+01:00"),  # ended 36 days ago
        reservation(2, 1, "2098-11-17T11:30:00+01:00", "2098-11-17T12:00:00+01:00"),  # ended exactly 30 days ago
        reservation(3, 6, "2098-11-17T12:00:00+01:00", "2098-11-17T12:30:00+01:00"),  # ended 30 days minus 30 min ago
        reservation(4, 1, "2098-12-15T17:00:00+01:00", "2098-12-15T18:00:00+01:00"),  # ended 42 h ago
        reservation(5, 1, "2098-12-20T17:00:00+01:00", "2098-12-20T18:00:00+01:00"),  # upcoming
    )
    overview = await get_owner_overview(repository, now=NOW)

    customers = {item.id: item.customer for item in overview.reservations}
    assert customers[1].phone is None
    assert customers[2].phone is None
    assert customers[3].phone == "+421 900 123 456"
    assert customers[4].phone == "+421 900 123 456"
    assert customers[5].phone == "+421 900 123 456"
    assert all(customer.first_name == "Marek" for customer in customers.values())
