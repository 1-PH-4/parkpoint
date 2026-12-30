import asyncio
import datetime as dt

import pytest

from app.db import seed
from app.db.seed import (
    BUSINESS_OWNER_ID,
    DEMO_USER_ID,
    MAX_CAPACITY,
    PRIVATE_OWNER_ID,
    build_rows,
    check_reset_allowed,
)
from app.mock.customers import MOCK_CUSTOMERS
from app.mock.reservations import demo_owner_reservations
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS


def test_seed_ids_are_unique():
    rows = build_rows()

    for group in (rows.users, rows.spots, rows.vehicles, rows.bookings):
        ids = [row.id for row in group]
        assert len(ids) == len(set(ids))


def test_seed_users_have_no_sample_photo():
    # The sample profile photo was removed from the frontend; without a photo the app shows initials.
    rows = build_rows()

    assert [user.photo_url for user in rows.users if user.photo_url is not None] == []


def test_seed_rows_point_to_existing_rows():
    rows = build_rows()
    user_ids = {user.id for user in rows.users}
    spot_ids = {spot.id for spot in rows.spots}
    vehicle_ids = {vehicle.id for vehicle in rows.vehicles}

    assert {spot.owner_id for spot in rows.spots} <= user_ids
    assert {photo.spot_id for photo in rows.photos} <= spot_ids
    assert {window.spot_id for window in rows.weekly_windows} <= spot_ids
    assert {vehicle.user_id for vehicle in rows.vehicles} <= user_ids
    assert {booking.spot_id for booking in rows.bookings} <= spot_ids
    assert {booking.customer_id for booking in rows.bookings} <= user_ids
    # vehicle_id may be NULL: the demo owner's customers have no vehicles stored.
    assert {booking.vehicle_id for booking in rows.bookings} - {None} <= vehicle_ids


def test_seed_has_one_weekly_window_per_spot_and_day():
    rows = build_rows()
    pairs = [(window.spot_id, window.day_of_week) for window in rows.weekly_windows]

    assert len(pairs) == len(set(pairs))


def test_seed_has_at_most_three_photos_per_spot():
    rows = build_rows()
    pairs = [(photo.spot_id, photo.position) for photo in rows.photos]

    assert len(pairs) == len(set(pairs))
    assert all(1 <= position <= 3 for _, position in pairs)


# The seed time moves the demo reservations, so check a few different days.
SEED_TIMES = [
    dt.datetime(2026, 12, 14, 9, 11, tzinfo=dt.UTC),
    dt.datetime(2026, 12, 23, 12, 0, tzinfo=dt.UTC),
    dt.datetime(2027, 3, 1, 0, 30, tzinfo=dt.UTC),
    dt.datetime(2027, 6, 15, 18, 0, tzinfo=dt.UTC),
]


@pytest.mark.parametrize("now", SEED_TIMES)
def test_seed_confirmed_bookings_stay_within_capacity(now):
    # The database no longer stops overbooking, so the seed must not create it.
    rows = build_rows(now)
    capacity = {spot.id: spot.capacity for spot in rows.spots}
    events: dict[int, list[tuple[dt.datetime, int]]] = {}
    for booking in rows.bookings:
        if booking.status == "confirmed":
            # A booking ending when another starts does not overlap it: -1 sorts first.
            events.setdefault(booking.spot_id, []).extend(
                [(booking.starts_at, 1), (booking.ends_at, -1)]
            )

    for spot_id, spot_events in events.items():
        parked = 0
        for _, change in sorted(spot_events):
            parked += change
            assert parked <= capacity[spot_id], f"spot {spot_id} is overbooked"


def test_seed_has_one_default_vehicle():
    rows = build_rows()

    assert sum(vehicle.is_default for vehicle in rows.vehicles) == 1


@pytest.mark.parametrize("now", SEED_TIMES)
def test_seed_customers_do_not_book_their_own_spots(now):
    rows = build_rows(now)
    owner_by_spot = {spot.id: spot.owner_id for spot in rows.spots}
    own_spot_bookings = [
        (booking.id, booking.spot_id)
        for booking in rows.bookings
        if booking.customer_id == owner_by_spot[booking.spot_id]
    ]

    # (booking id, spot id) of every booking whose customer owns the spot.
    assert own_spot_bookings == []


@pytest.mark.parametrize("host", ["localhost", "127.0.0.1", "::1"])
def test_reset_is_allowed_on_local_hosts(host):
    assert check_reset_allowed(host, reset=True, allow_remote=False) is None


@pytest.mark.parametrize("host", ["db.abcdefgh.supabase.co", "10.0.0.5", "db", None])
def test_reset_is_refused_on_remote_hosts(host):
    message = check_reset_allowed(host, reset=True, allow_remote=False)

    assert message is not None
    assert repr(host) in message
    assert "--allow-remote" in message


def test_reset_on_remote_host_is_allowed_with_the_flag():
    assert check_reset_allowed("db.abcdefgh.supabase.co", reset=True, allow_remote=True) is None


@pytest.mark.parametrize("host", ["localhost", "db.abcdefgh.supabase.co", None])
def test_seeding_without_reset_is_never_refused(host):
    assert check_reset_allowed(host, reset=False, allow_remote=False) is None


def test_refused_reset_exits_before_any_query(monkeypatch, capsys):
    def no_session():
        raise AssertionError("The database was opened before the host check")

    monkeypatch.setattr(
        seed.settings,
        "DATABASE_URL",
        "postgresql+asyncpg://user:secret@db.abcdefgh.supabase.co:5432/postgres",
    )
    monkeypatch.setattr(seed, "AsyncSessionLocal", no_session)

    # --yes only skips the question; it must not skip the host check.
    with pytest.raises(SystemExit) as exit_info:
        asyncio.run(seed.run(reset=True, assume_yes=True))

    assert exit_info.value.code == 1
    assert "--allow-remote" in capsys.readouterr().out


def test_seed_users_match_the_backend_mock_customers():
    rows = build_rows()
    users = {user.id: user for user in rows.users}

    for user_id, contact in MOCK_CUSTOMERS.items():
        assert (users[user_id].first_name, users[user_id].phone) == (
            contact.first_name,
            contact.phone,
        )
    assert users[PRIVATE_OWNER_ID].first_name == "Marta"
    assert {spot.owner_id for spot in rows.spots if spot.id not in MOCK_OWNER_SPOT_IDS} == {
        PRIVATE_OWNER_ID,
        BUSINESS_OWNER_ID,
    }


def test_seed_spot_provider_type_comes_from_its_owner():
    rows = build_rows()
    users = {user.id: user for user in rows.users}
    spots = {spot.id: spot for spot in rows.spots}

    for mock in MOCK_SPOTS:
        owner = users[spots[mock.id].owner_id]
        assert owner.provider_type == mock.provider_type, f"spot {mock.id}"
        assert owner.owner_registration_completed_at is not None


def test_seed_only_owners_have_a_provider_type():
    rows = build_rows()
    owners = {spot.owner_id for spot in rows.spots}

    for user in rows.users:
        assert (user.provider_type is not None) == (user.id in owners), user.id
    assert DEMO_USER_ID in owners


def test_seed_emails_are_unique_without_regard_to_case():
    emails = [user.email.lower() for user in build_rows().users]

    assert len(emails) == len(set(emails))


def test_seed_has_the_demo_owner_reservations():
    now = SEED_TIMES[1]
    rows = build_rows(now)
    demo = demo_owner_reservations(MOCK_SPOTS, MOCK_OWNER_SPOT_IDS, now)
    seeded = [booking for booking in rows.bookings if booking.reference.startswith("PP-DEMO-")]

    assert len(seeded) == len(demo) > 0
    assert {booking.spot_id for booking in seeded} <= set(MOCK_OWNER_SPOT_IDS)
    assert all(booking.customer_id in {2, 3, 4} for booking in seeded)
    assert all(booking.spot_price + booking.platform_fee == booking.amount for booking in seeded)


def test_seed_copies_capacity_and_city_from_the_mock_spots():
    rows = build_rows()
    spots = {spot.id: spot for spot in rows.spots}

    for mock in MOCK_SPOTS:
        assert spots[mock.id].city == mock.city
        assert spots[mock.id].capacity == min(mock.capacity, MAX_CAPACITY)
    assert spots[11].city == "Margecany"


def test_seed_capacities_fit_the_database_check():
    # ck_spots_capacity: capacity BETWEEN 1 AND 10.
    assert all(1 <= spot.capacity <= 10 for spot in build_rows().spots)

