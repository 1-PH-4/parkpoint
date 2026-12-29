"""Tests of the real availability history: the state of one hour without a
database, and record_finished_hours on the test database (skipped without
TEST_DATABASE_URL)."""

import asyncio
import datetime as dt
import random
from dataclasses import replace

import pytest
from sqlalchemy import insert, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.export_training_data import TRAINING_QUERY
from app.domain.spot import (
    ConfirmedBooking,
    DayAvailability,
    OneOffAvailability,
    WeeklyAvailability,
)
from app.mock.spots import MOCK_SPOTS
from app.models import Booking, ParkingPredictionData
from app.models import Spot as SpotRow
from app.services import availability_rules
from app.services.availability_history import hour_rows, record_finished_hours
from app.tests.sql_helpers import create_test_engine, load_test_data

HOUR = dt.timedelta(hours=1)
HALF = dt.timedelta(minutes=30)
MINUTE = dt.timedelta(minutes=1)
# Monday 2 March 2026, 10:00 in Košice.
MONDAY_10 = dt.datetime(2026, 3, 2, 9, tzinfo=dt.UTC)
NOW = MONDAY_10 + 3 * HOUR + dt.timedelta(minutes=7)  # three finished hours


def _spot(**changes):
    """A one-place spot offered on Mondays from 08:00 to 18:00."""
    monday = DayAvailability(day="mon", starts_at=dt.time(8), ends_at=dt.time(18))
    base = replace(
        MOCK_SPOTS[1],
        id=50,
        capacity=1,
        entry_method="free",
        entry_code=None,
        provider_type="private",
        availability=WeeklyAvailability(windows=(monday,)),
        one_off_windows=(),
        blocked_dates=(),
        confirmed_bookings=(),
        status="active",
    )
    return replace(base, **changes)


def _booking(start, end, booking_id=1):
    return ConfirmedBooking(starts_at=start, ends_at=end, reservation_id=booking_id)


def _states(spot, hour=MONDAY_10):
    return [
        (row["status"], row["booking_id"], row["ends_at"] - row["starts_at"])
        for row in hour_rows(spot, hour)
    ]


def test_free_hour_and_hour_outside_the_schedule():
    assert _states(_spot()) == [("available", None, HOUR)]
    assert _states(_spot(), MONDAY_10 + 9 * HOUR) == []  # 19:00
    assert _states(_spot(), MONDAY_10 + dt.timedelta(days=1)) == []


def test_booked_hour_points_to_its_booking():
    spot = _spot(confirmed_bookings=(_booking(MONDAY_10, MONDAY_10 + 2 * HOUR, 7),))
    assert _states(spot) == [("reserved", 7, HOUR)]
    assert _states(spot, MONDAY_10 + 2 * HOUR) == [("available", None, HOUR)]


def test_booking_from_the_middle_splits_the_hour():
    spot = _spot(confirmed_bookings=(_booking(MONDAY_10 + HALF, MONDAY_10 + HOUR),))
    assert _states(spot) == [("available", None, HALF), ("reserved", 1, HALF)]


def test_spot_is_reserved_only_when_no_place_is_left():
    one = _booking(MONDAY_10, MONDAY_10 + HOUR, 1)
    two = _booking(MONDAY_10, MONDAY_10 + HOUR, 2)
    half_full = _spot(capacity=2, confirmed_bookings=(one,))
    assert _states(half_full) == [("available", None, HOUR)]
    full = _spot(capacity=2, confirmed_bookings=(one, two))
    assert _states(full)[0][0] == "reserved"


def test_blocked_paused_and_pending_spots():
    day = MONDAY_10.date()
    assert _states(_spot(blocked_dates=(day,))) == [("blocked", None, HOUR)]
    assert _states(_spot(status="paused")) == [("inactive", None, HOUR)]
    assert _states(_spot(status="pending")) == []
    # Pausing never cancels a booking.
    booked = _booking(MONDAY_10, MONDAY_10 + HOUR)
    paused = _spot(status="paused", confirmed_bookings=(booked,))
    assert _states(paused) == [("reserved", 1, HOUR)]


def test_one_off_window_is_offered():
    tuesday = MONDAY_10 + dt.timedelta(days=1)
    window = OneOffAvailability(
        date=tuesday.date(), starts_at=dt.time(10), ends_at=dt.time(10, 30)
    )
    assert _states(_spot(one_off_windows=(window,)), tuesday) == [
        ("available", None, HALF)
    ]


@pytest.fixture(params=[1, 10, 30], ids="step {}".format)
def booking_step(request, monkeypatch):
    """The history must not depend on how finely people can book."""
    monkeypatch.setattr(availability_rules, "STEP", request.param * MINUTE)


@pytest.mark.parametrize(
    ("start", "end", "taken"),
    [(50, 80, 10), (20, 50, 30), (0, 10, 10), (-30, 90, 60), (13, 44, 31), (-7, 1, 1)],
)
def test_booking_is_written_with_its_exact_minutes(booking_step, start, end, taken):
    booking = _booking(MONDAY_10 + start * MINUTE, MONDAY_10 + end * MINUTE)
    states = _states(_spot(confirmed_bookings=(booking,)))
    minutes = {"reserved": 0, "available": 0}
    for status, _, length in states:
        minutes[status] += length // MINUTE
    assert minutes == {"reserved": taken, "available": 60 - taken}


def test_bookings_one_after_another_do_not_fill_two_places(booking_step):
    bookings = (
        _booking(MONDAY_10 - 20 * MINUTE, MONDAY_10 + 13 * MINUTE, 1),
        _booking(MONDAY_10 + 14 * MINUTE, MONDAY_10 + 50 * MINUTE, 2),
    )
    spot = _spot(capacity=2, confirmed_bookings=bookings)
    assert _states(spot) == [("available", None, HOUR)]


def test_history_matches_the_bookings_minute_by_minute(booking_step):
    """Random windows, bookings and capacities, at any minute."""
    rng = random.Random(7)
    for _ in range(200):
        capacity = rng.randint(1, 3)
        opens, closes = sorted(rng.sample(range(9 * 60, 14 * 60), 2))
        window = DayAvailability(
            day="mon",
            starts_at=dt.time(*divmod(opens, 60)),
            ends_at=dt.time(*divmod(closes, 60)),
        )
        bookings = []
        for booking_id in range(1, rng.randint(2, 9)):
            start = MONDAY_10 + rng.randint(-60, 170) * MINUTE
            end = start + rng.randint(1, 90) * MINUTE
            bookings.append(_booking(start, end, booking_id))
        spot = _spot(
            capacity=capacity,
            availability=WeeklyAvailability(windows=(window,)),
            confirmed_bookings=tuple(bookings),
        )
        rows = [row for n in range(3) for row in hour_rows(spot, MONDAY_10 + n * HOUR)]
        for minute in range(180):
            now = MONDAY_10 + minute * MINUTE
            expected = ["available"] if opens <= 10 * 60 + minute < closes else []
            if sum(b.starts_at <= now < b.ends_at for b in bookings) >= capacity:
                expected = ["reserved"]
            state = [r["status"] for r in rows if r["starts_at"] <= now < r["ends_at"]]
            assert state == expected


async def _history(engine) -> list[tuple]:
    async with AsyncSession(engine) as session:
        rows = await session.execute(
            select(
                ParkingPredictionData.starts_at,
                ParkingPredictionData.status,
                ParkingPredictionData.booking_id,
            )
            .where(ParkingPredictionData.spot_id == 50)
            .order_by(ParkingPredictionData.starts_at)
        )
        return [tuple(row) for row in rows]


async def _record(engine, now) -> int:
    async with AsyncSession(engine) as session, session.begin():
        return await record_finished_hours(session, now)


@pytest.fixture
async def engine(sql_database_url):
    """One spot, booked 11:00 to 12:00, that exists since January."""
    booking = _booking(MONDAY_10 + HOUR, MONDAY_10 + 2 * HOUR, None)
    await load_test_data(
        sql_database_url,
        spots=(_spot(confirmed_bookings=(booking,)),),
        owner_spot_ids=(50,),
    )
    engine = create_test_engine(sql_database_url)
    async with AsyncSession(engine) as session, session.begin():
        january = dt.datetime(2026, 1, 1, tzinfo=dt.UTC)
        await session.execute(update(SpotRow).values(created_at=january))
    try:
        yield engine
    finally:
        await engine.dispose()


@pytest.mark.anyio
async def test_empty_history_starts_with_the_last_finished_hour(engine):
    assert await _record(engine, NOW) == 1
    assert await _history(engine) == [(MONDAY_10 + 2 * HOUR, "available", None)]


@pytest.mark.anyio
async def test_missed_hours_are_added_once(engine):
    assert await _record(engine, MONDAY_10 + HOUR) == 1
    assert await _record(engine, NOW) == 2
    assert await _record(engine, NOW + dt.timedelta(minutes=20)) == 0
    history = await _history(engine)
    assert [(start, status) for start, status, _ in history] == [
        (MONDAY_10, "available"),
        (MONDAY_10 + HOUR, "reserved"),
        (MONDAY_10 + 2 * HOUR, "available"),
    ]
    assert history[1][2] is not None  # the booking behind it


@pytest.mark.anyio
async def test_cancelled_booking_does_not_count(engine):
    await _record(engine, MONDAY_10 + HOUR)
    async with AsyncSession(engine) as session, session.begin():
        await session.execute(
            update(Booking).values(status="cancelled", cancelled_at=MONDAY_10 - HOUR)
        )
    await _record(engine, NOW)
    assert {status for _, status, _ in await _history(engine)} == {"available"}


@pytest.mark.anyio
async def test_catch_up_is_limited_and_never_before_the_spot_existed(engine):
    async def set_up(created_at):
        async with AsyncSession(engine) as session, session.begin():
            await session.execute(update(SpotRow).values(created_at=created_at))

    old = MONDAY_10 - dt.timedelta(days=60)
    async with AsyncSession(engine) as session, session.begin():
        await session.execute(
            insert(ParkingPredictionData).values(
                spot_id=50, starts_at=old, ends_at=old + HOUR, status="available"
            )
        )
    await set_up(MONDAY_10 + HOUR + HALF)  # created at 11:30
    assert await _record(engine, NOW) == 1  # only 12:00 to 13:00
    # A week later: the 7 days back reach just this Monday, not the 60 days.
    await set_up(old)
    later = NOW + dt.timedelta(days=70)
    await _record(engine, later)
    newest = [start for start, _, _ in await _history(engine)][2:]
    assert newest
    assert min(newest) >= later - dt.timedelta(days=7, hours=1)


@pytest.mark.anyio
async def test_two_backends_write_an_hour_only_once(engine):
    await _record(engine, MONDAY_10 + HOUR)
    await asyncio.gather(*(_record(engine, NOW) for _ in range(5)))
    starts = [start for start, _, _ in await _history(engine)]
    assert len(starts) == len(set(starts)) == 3


@pytest.mark.anyio
async def test_deleted_spot_is_not_used_for_training(engine):
    """Its history stays, but the map must not show a spot nobody can book."""
    await _record(engine, NOW)

    async def training_rows() -> int:
        async with AsyncSession(engine) as session:
            return len((await session.execute(TRAINING_QUERY)).all())

    assert await training_rows() == 1
    async with AsyncSession(engine) as session, session.begin():
        await session.execute(update(SpotRow).values(deleted_at=NOW))
    assert await training_rows() == 0
    assert len(await _history(engine)) == 1
