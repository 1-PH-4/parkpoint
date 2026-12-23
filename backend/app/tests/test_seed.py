from itertools import pairwise

from app.db.seed import build_rows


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
