import datetime as dt
from collections import defaultdict
from decimal import Decimal

import pytest

from app.db.prediction_data import TZ, generate_dataset, offered
from app.db.training_spots import PLAN, make_spots
from app.ml.features import in_slovakia

NOW = dt.datetime(2026, 12, 23, 22, 0, tzinfo=dt.UTC)


@pytest.fixture(scope="module")
def data():
    return generate_dataset(spot_count=40, row_count=2000, now=NOW)


def test_spots_are_in_slovakia_and_valid():
    spots = make_spots()

    assert len(spots) == len(PLAN)
    assert len({spot.city for spot in spots}) == 8
    for spot in spots:
        assert in_slovakia(spot.latitude, spot.longitude)
        assert 1 <= spot.capacity <= 10
        assert 0.1 <= spot.price <= 20
        assert len(spot.description) <= 200
        assert (spot.entry_code is not None) == (spot.entry_method == "code")
        assert spot.windows


def test_same_seed_gives_same_dataset_other_seed_differs(data):
    assert data == generate_dataset(40, 2000, NOW)
    assert data.rows != generate_dataset(40, 2000, NOW, seed=7).rows


def test_history_has_the_requested_rows_and_nothing_in_the_future(data):
    assert len(data.rows) == 2000
    assert {row.status for row in data.rows} == {
        "available",
        "reserved",
        "blocked",
        "inactive",
    }
    assert all(row.ends_at > row.starts_at for row in data.rows)
    assert max(row.ends_at for row in data.rows) <= NOW
    assert {row.spot_key for row in data.rows} == {s.key for s in data.spots}


def test_bookings_follow_the_rules_of_the_backend(data):
    spots = {spot.key: spot for spot in data.spots}
    occupied = defaultdict(int)

    for booking in data.bookings:
        spot = spots[booking.spot_key]
        assert booking.ends_at > booking.starts_at
        assert booking.created_at < booking.starts_at
        assert booking.amount == booking.spot_price + booking.platform_fee
        hours = int((booking.ends_at - booking.starts_at).total_seconds() // 3600)
        for step in range(hours):
            hour = booking.starts_at + dt.timedelta(hours=step)
            assert offered(spot, hour.astimezone(TZ))
            if booking.status == "confirmed":
                occupied[spot.key, hour] += 1
        if booking.status == "cancelled":
            free_until = booking.starts_at - dt.timedelta(minutes=60)
            assert booking.created_at < booking.cancelled_at <= free_until
        else:
            assert booking.cancelled_at is None

    # Never more confirmed bookings than places.
    assert all(n <= spots[key].capacity for (key, _), n in occupied.items())
    assert len({b.reference for b in data.bookings}) == len(data.bookings)
    assert all(b.spot_price > Decimal(0) for b in data.bookings)


def test_rows_are_consistent_with_bookings(data):
    spots = {spot.key: spot for spot in data.spots}
    bookings = {booking.key: booking for booking in data.bookings}
    by_spot = defaultdict(list)
    for booking in data.bookings:
        if booking.status == "confirmed":
            by_spot[booking.spot_key].append(booking)

    for row in data.rows:
        booking = bookings.get(row.booking_key)
        if row.status != "reserved":
            assert row.booking_key is None
        else:
            assert booking is not None and booking.spot_key == row.spot_key
            assert booking.starts_at < row.ends_at and row.starts_at < booking.ends_at
        if row.status in ("blocked", "inactive"):
            # The owner cannot block or switch off an hour with a confirmed booking.
            assert not any(
                b.starts_at < row.ends_at and row.starts_at < b.ends_at
                for b in by_spot[row.spot_key]
            )
        if row.status == "reserved" and booking.status == "confirmed":
            taken = sum(
                b.starts_at < row.ends_at and row.starts_at < b.ends_at
                for b in by_spot[row.spot_key]
            )
            assert taken >= spots[row.spot_key].capacity


def test_cancellation_is_a_reserved_row_then_an_available_row(data):
    bookings = {booking.key: booking for booking in data.bookings}
    cancelled = [
        row
        for row in data.rows
        if row.booking_key and bookings[row.booking_key].status == "cancelled"
    ]

    assert cancelled
    for row in cancelled:
        booking = bookings[row.booking_key]
        assert row.recorded_at == booking.created_at
        assert any(
            other.status == "available"
            and other.spot_key == row.spot_key
            and other.starts_at == row.starts_at
            and other.recorded_at == booking.cancelled_at
            for other in data.rows
        )


def test_demand_follows_the_district_and_the_hour(data):
    spots = {spot.key: spot for spot in data.spots}

    def reserved_share(kind, weekday, hours):
        rows = [
            row
            for row in data.rows
            if spots[row.spot_key].kind == kind
            and row.status in ("reserved", "available")
            and (row.starts_at.astimezone(TZ).weekday() < 5) == weekday
            and row.starts_at.astimezone(TZ).hour in hours
        ]
        return sum(row.status == "reserved" for row in rows) / len(rows)

    daytime, night = range(9, 17), [22, 23, 0, 1, 2, 3, 4, 5]
    assert reserved_share("centre", True, daytime) > reserved_share(
        "centre", True, night
    )
    assert reserved_share("estate", True, night) > reserved_share(
        "estate", True, daytime
    )
