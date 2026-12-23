import asyncio
from itertools import pairwise

import pytest

from app.db import seed
from app.db.seed import build_rows, check_reset_allowed


def test_seed_ids_are_unique():
    rows = build_rows()

    for group in (rows.users, rows.spots, rows.vehicles, rows.bookings):
        ids = [row.id for row in group]
        assert len(ids) == len(set(ids))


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
    assert {booking.vehicle_id for booking in rows.bookings} <= vehicle_ids


def test_seed_has_one_weekly_window_per_spot_and_day():
    rows = build_rows()
    pairs = [(window.spot_id, window.day_of_week) for window in rows.weekly_windows]

    assert len(pairs) == len(set(pairs))


def test_seed_has_at_most_three_photos_per_spot():
    rows = build_rows()
    pairs = [(photo.spot_id, photo.position) for photo in rows.photos]

    assert len(pairs) == len(set(pairs))
    assert all(1 <= position <= 3 for _, position in pairs)


def test_seed_confirmed_bookings_do_not_overlap():
    rows = build_rows()
    confirmed = sorted(
        (booking for booking in rows.bookings if booking.status == "confirmed"),
        key=lambda booking: (booking.spot_id, booking.starts_at),
    )

    for previous, current in pairwise(confirmed):
        if previous.spot_id == current.spot_id:
            assert previous.ends_at <= current.starts_at


def test_seed_has_one_default_vehicle():
    rows = build_rows()

    assert sum(vehicle.is_default for vehicle in rows.vehicles) == 1


def test_seed_customers_do_not_book_their_own_spots():
    rows = build_rows()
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
