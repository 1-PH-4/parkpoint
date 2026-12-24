"""Write the real availability of the spots into parking_prediction_data.

The history is written after the fact: once an hour is over, every spot that was
offered in it gets a row with what really happened. Nothing is written when a
booking is made, so a booking cancelled in time never counts as a taken spot, and
no hour is counted twice.

If the backend was off, the missed hours are added when it starts. Bookings and
schedules change only through the backend, so the database still describes them.
"""

from dataclasses import replace
from datetime import UTC, datetime, timedelta

from sqlalchemy import func, insert, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.spot import Spot
from app.models import ParkingPredictionData
from app.models import Spot as SpotRow
from app.repositories.sql_rows import load_spots, spot_query
from app.services.availability_rules import STEP, interval_is_scheduled

HOUR = timedelta(hours=1)
MAX_CATCH_UP = timedelta(days=7)
# Any fixed number, it only has to differ from other advisory locks.
_LOCK_ID = 7_275_001

# The state of a spot and the booking behind it.
State = tuple[str, int | None]


def slot_state(spot: Spot, starts_at: datetime, ends_at: datetime) -> State | None:
    """What a 30-minute slot was, or None when the spot was not offered.

    "reserved" means that no place was left. A paused spot is "inactive" in the
    hours its schedule offers, but its confirmed bookings still count.
    """
    bookings = [
        booking
        for booking in spot.confirmed_bookings
        if booking.starts_at < ends_at and booking.ends_at > starts_at
    ]
    if len(bookings) >= spot.capacity:
        latest = max(bookings, key=lambda booking: booking.starts_at)
        return "reserved", latest.reservation_id
    if spot.status == "pending":
        return None
    if interval_is_scheduled(spot, starts_at, ends_at):
        return ("available" if spot.is_active else "inactive"), None
    # A day blocked by the owner: would the weekly schedule offer it otherwise?
    if spot.blocked_dates and interval_is_scheduled(
        replace(spot, blocked_dates=()), starts_at, ends_at
    ):
        return ("blocked" if spot.is_active else "inactive"), None
    return None


def hour_rows(spot: Spot, hour: datetime) -> list[dict]:
    """The history rows of one spot for the hour from `hour`.

    One row, or two of 30 minutes when the state changed in the middle.
    """
    middle, end = hour + STEP, hour + HOUR
    first, second = slot_state(spot, hour, middle), slot_state(spot, middle, end)
    if first == second:
        parts = [(hour, end, first)]
    else:
        parts = [(hour, middle, first), (middle, end, second)]
    return [
        {
            "spot_id": spot.id,
            "booking_id": state[1],
            "starts_at": starts_at,
            "ends_at": ends_at,
            "status": state[0],
        }
        for starts_at, ends_at, state in parts
        if state is not None
    ]


async def record_finished_hours(session: AsyncSession, now: datetime) -> int:
    """Add the rows of every finished hour that is not in the history yet.

    Returns how many rows were added. The caller commits. An empty history starts
    with the last finished hour: older schedules are not known.
    """
    # Two running backends must not write the same hour. The lock ends with the
    # transaction, and the one that did not get it has nothing to do.
    if not await session.scalar(
        text("SELECT pg_try_advisory_xact_lock(:id)"), {"id": _LOCK_ID}
    ):
        return 0

    end = now.astimezone(UTC).replace(minute=0, second=0, microsecond=0)
    recorded_until = await session.scalar(
        select(func.max(ParkingPredictionData.ends_at))
    )
    start = max(recorded_until or end - HOUR, end - MAX_CATCH_UP)
    if start >= end:
        return 0
    # A history written by something else may end in the middle of an hour.
    if start != start.replace(minute=0, second=0, microsecond=0):
        start = start.replace(minute=0, second=0, microsecond=0) + HOUR

    created_at = dict(
        (await session.execute(select(SpotRow.id, SpotRow.created_at))).tuples().all()
    )
    rows = []
    for spot in await load_spots(
        session, spot_query().where(SpotRow.deleted_at.is_(None))
    ):
        # Only the bookings of these hours, so a long history does not slow it down.
        spot = replace(
            spot,
            confirmed_bookings=tuple(
                booking
                for booking in spot.confirmed_bookings
                if booking.starts_at < end and booking.ends_at > start
            ),
        )
        hour = start
        while hour < end:
            if hour >= created_at[spot.id]:
                rows.extend(hour_rows(spot, hour))
            hour += HOUR
    if rows:
        await session.execute(insert(ParkingPredictionData), rows)
    return len(rows)
