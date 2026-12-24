"""Mock spots, bookings and availability history for training the prediction.

Pure Python with no database access, so it can be tested and reused. The CLI
that writes the rows is app/db/seed_prediction.py. The spots come from
app/db/training_spots.py.

The three tables are made from one simulation, so they agree with each other:

1. Every spot has a weekly window, a few days when the offer is off
   ("inactive") and a few blocks the owner blocked ("blocked").
2. Customers book the spot hour by hour. How likely a booking is depends on
   the district (the centre fills up on weekday daytime, housing estates in
   the evening and at night, the outskirts at weekend afternoons), on the hour,
   the type of the spot and its price. A booking never leaves the weekly
   window, never overlaps a blocked or inactive hour and never exceeds the
   capacity of the spot. About one in twelve bookings is cancelled, at the
   earliest an hour before the start (the free-cancellation rule).
3. The history rows are hours of that simulation: "reserved" when every place
   of the spot is taken by a confirmed booking (booking_id points to one of
   them), otherwise "available", "blocked" or "inactive". A cancellation is an
   append-only pair of rows: "reserved" when it was booked, "available" when it
   was cancelled.
"""

import datetime as dt
import math
import random
from dataclasses import dataclass, field
from decimal import ROUND_HALF_UP, Decimal
from zoneinfo import ZoneInfo

from app.db.training_spots import PLAN, SpotDraft, make_spots
from app.ml.holidays import is_day_off

TZ = ZoneInfo("Europe/Bratislava")
# Real bookings are PP-000123, so a mock one is always recognised by its number.
MOCK_REFERENCE_PREFIX = "PP-T"
MOCK_ROWS = 250 * len(PLAN)  # enough hours for every spot of the plan

# Local hour 0 to 23 -> how busy a spot of that kind is, 0 to 1.
CENTRE_WEEKDAY = (
    0.15,
    0.10,
    0.10,
    0.10,
    0.10,
    0.15,
    0.30,
    0.60,
    0.90,
    1.00,
    1.00,
    1.00,
    1.00,
    1.00,
    1.00,
    1.00,
    0.95,
    0.85,
    0.70,
    0.65,
    0.55,
    0.40,
    0.30,
    0.20,
)
CENTRE_WEEKEND = (
    0.20,
    0.15,
    0.10,
    0.10,
    0.10,
    0.10,
    0.15,
    0.20,
    0.30,
    0.45,
    0.60,
    0.75,
    0.85,
    0.90,
    0.90,
    0.85,
    0.85,
    0.90,
    0.95,
    0.90,
    0.80,
    0.65,
    0.45,
    0.30,
)
ESTATE_WEEKDAY = (
    1.00,
    1.00,
    1.00,
    1.00,
    1.00,
    0.95,
    0.85,
    0.60,
    0.40,
    0.30,
    0.30,
    0.30,
    0.30,
    0.30,
    0.30,
    0.35,
    0.45,
    0.65,
    0.85,
    0.95,
    1.00,
    1.00,
    1.00,
    1.00,
)
ESTATE_WEEKEND = (
    1.00,
    1.00,
    1.00,
    1.00,
    1.00,
    1.00,
    0.95,
    0.90,
    0.85,
    0.80,
    0.75,
    0.70,
    0.70,
    0.70,
    0.70,
    0.70,
    0.75,
    0.80,
    0.85,
    0.90,
    0.95,
    1.00,
    1.00,
    1.00,
)
OUTSKIRTS_WEEKDAY = (0.50,) * 24
OUTSKIRTS_WEEKEND = (0.50,) * 10 + (1.00,) * 8 + (0.50,) * 6

# kind of district -> (base demand, weekday curve, weekend curve)
DEMAND = {
    "centre": (0.85, CENTRE_WEEKDAY, CENTRE_WEEKEND),
    "estate": (0.65, ESTATE_WEEKDAY, ESTATE_WEEKEND),
    "outskirts": (0.45, OUTSKIRTS_WEEKDAY, OUTSKIRTS_WEEKEND),
}
# Booking lengths in hours and their weights, per kind of district.
DURATIONS = {
    "centre": ((1, 2, 3, 4, 6), (3, 4, 3, 2, 1)),
    "estate": ((2, 4, 8, 10, 12), (2, 2, 3, 2, 1)),
    "outskirts": ((2, 3, 4, 6), (2, 3, 3, 2)),
}

ARRIVAL_SCALE = 3.0  # tunes how full the spots get
CANCEL_SHARE = 0.08
BLOCK_DAY_SHARE = 0.05  # share of days with a block of 2 to 4 hours
INACTIVE_DAY_SHARE = 0.04  # share of days a spot's offer is switched off
PAUSED_DAYS = 7  # a paused spot was inactive for this many last days
FREE_CANCEL_MINUTES = 60
FEE_RATE = Decimal("0.12")  # the mock fee of frontend/src/lib/bookingPrice.js
CUSTOMER_IDS = (2, 3, 4)  # customers of the seed; user 1 is the demo user, left clean
PLATE_LETTERS = "ABCDEFGHJKLMNPRSTUVXYZ"


@dataclass(frozen=True)
class BookingDraft:
    key: int
    spot_key: int
    customer_id: int
    plate: str
    starts_at: dt.datetime
    ends_at: dt.datetime
    status: str  # "confirmed" or "cancelled"
    created_at: dt.datetime
    cancelled_at: dt.datetime | None
    spot_price: Decimal
    platform_fee: Decimal
    amount: Decimal
    reference: str


@dataclass(frozen=True)
class PredictionRow:
    spot_key: int
    booking_key: int | None
    starts_at: dt.datetime
    ends_at: dt.datetime
    status: str
    recorded_at: dt.datetime


@dataclass
class Dataset:
    spots: list[SpotDraft] = field(default_factory=list)
    bookings: list[BookingDraft] = field(default_factory=list)
    rows: list[PredictionRow] = field(default_factory=list)


def _minutes(value: dt.time) -> int:
    return value.hour * 60 + value.minute


def offered(spot: SpotDraft, local: dt.datetime) -> bool:
    """Is the whole hour starting at `local` inside a weekly window of the spot?"""
    slot_start = local.hour * 60
    slot_end = slot_start + 60

    today = spot.windows.get(local.weekday())
    if today is not None:
        start, end = _minutes(today[0]), _minutes(today[1])
        if start == end:  # 00:00 to 00:00, the whole day
            return True
        if start < end and start <= slot_start and slot_end <= end:
            return True
        if end < start and slot_start >= start:  # runs on past midnight
            return True

    # The tail of yesterday's window that went past midnight.
    yesterday = spot.windows.get((local.weekday() - 1) % 7)
    if yesterday is not None:
        start, end = _minutes(yesterday[0]), _minutes(yesterday[1])
        if end < start and slot_end <= end:
            return True
    return False


def demand(spot: SpotDraft, local: dt.datetime) -> float:
    """How full the spot is in the hour at `local`, per place, 0.02 to 0.95."""
    base, weekday, weekend = DEMAND[spot.kind]
    curve = weekend if is_day_off(local.date()) else weekday
    p = base * curve[local.hour]
    if spot.spot_type == "covered":
        p *= 1.15
    p *= min(1.2, max(0.6, 1.0 - 0.08 * (spot.price - 1.2)))
    p *= 1.0 + 0.1 * math.sin(2 * math.pi * local.weekday() / 7)
    return min(0.95, max(0.02, p))


def _states(spot: SpotDraft, hours: list[dt.datetime], seed: int) -> list[str | None]:
    """Per hour: None (not offered), "open", "blocked" or "inactive"."""
    paused_from = len(hours) - PAUSED_DAYS * 24
    days: dict[dt.date, tuple[bool, int, int]] = {}
    states: list[str | None] = []
    for index, hour in enumerate(hours):
        local = hour.astimezone(TZ)
        if not offered(spot, local):
            states.append(None)
            continue
        if local.date() not in days:
            rng = random.Random(f"{seed}-{spot.key}-{local.date()}")
            block_start = rng.randint(8, 20)
            days[local.date()] = (
                rng.random() < INACTIVE_DAY_SHARE,
                block_start if rng.random() < BLOCK_DAY_SHARE else -1,
                rng.randint(2, 4),
            )
        inactive, block_start, block_length = days[local.date()]
        if inactive or (spot.status == "paused" and index >= paused_from):
            states.append("inactive")
        elif block_start <= local.hour < block_start + block_length:
            states.append("blocked")
        else:
            states.append("open")
    return states


def _schedule(
    spot: SpotDraft, hours: list[dt.datetime], states: list[str | None], rng
) -> list[tuple[int, int]]:
    """Place the bookings of one spot, as (first hour index, length in hours)."""
    lengths, weights = DURATIONS[spot.kind]
    mean_length = sum(n * w for n, w in zip(lengths, weights)) / sum(weights)
    occupied = [0] * len(hours)
    placed = []
    for index, hour in enumerate(hours):
        if states[index] != "open":
            continue
        arrival = demand(spot, hour.astimezone(TZ)) * ARRIVAL_SCALE / mean_length
        for _ in range(spot.capacity):
            if rng.random() >= min(0.9, arrival):
                continue
            wanted = rng.choices(lengths, weights)[0]
            run = 0
            while (
                run < wanted
                and index + run < len(hours)
                and states[index + run] == "open"
                and occupied[index + run] < spot.capacity
            ):
                run += 1
            if run:
                placed.append((index, run))
                for step in range(run):
                    occupied[index + step] += 1
    return placed


def _money(value: Decimal) -> Decimal:
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _booking(
    key: int, spot: SpotDraft, start: dt.datetime, length: int, rng
) -> BookingDraft:
    created = start - dt.timedelta(minutes=rng.randint(30, 72 * 60))
    cancelled_at = None
    free_until = start - dt.timedelta(minutes=FREE_CANCEL_MINUTES)
    if rng.random() < CANCEL_SHARE and free_until - created > dt.timedelta(minutes=30):
        cancelled_at = created + (free_until - created) * rng.uniform(0.1, 1.0)
        cancelled_at = cancelled_at.replace(microsecond=0)
    spot_price = _money(Decimal(str(spot.price)) * length)
    fee = _money(spot_price * FEE_RATE)
    return BookingDraft(
        key=key,
        spot_key=spot.key,
        customer_id=rng.choice(CUSTOMER_IDS),
        plate=f"KE{rng.randint(100, 999)}{rng.choice(PLATE_LETTERS)}{rng.choice(PLATE_LETTERS)}",
        starts_at=start,
        ends_at=start + dt.timedelta(hours=length),
        status="confirmed" if cancelled_at is None else "cancelled",
        created_at=created,
        cancelled_at=cancelled_at,
        spot_price=spot_price,
        platform_fee=fee,
        amount=spot_price + fee,
        reference=f"{MOCK_REFERENCE_PREFIX}{key:05d}",
    )


def generate_dataset(
    spot_count: int,
    row_count: int,
    now: dt.datetime,
    days: int = 90,
    seed: int = 42,
) -> Dataset:
    """Spots, their bookings and `row_count` rows of availability history.

    The history covers the last `days` days up to the full hour before `now`,
    so nothing is in the future. The same arguments give the same dataset.
    """
    rng = random.Random(seed)
    end = now.astimezone(dt.UTC).replace(minute=0, second=0, microsecond=0)
    hours = [end - dt.timedelta(hours=n) for n in range(days * 24, 0, -1)]

    data = Dataset(spots=make_spots(spot_count, seed))
    pools: list[list[tuple[int, str, int | None]]] = []  # (hour index, status, booking)
    for spot in data.spots:
        states = _states(spot, hours, seed)
        covering: dict[int, list[BookingDraft]] = {}
        for first, length in _schedule(spot, hours, states, rng):
            booking = _booking(len(data.bookings) + 1, spot, hours[first], length, rng)
            data.bookings.append(booking)
            if booking.status == "confirmed":
                for index in range(first, first + length):
                    covering.setdefault(index, []).append(booking)

        pool = []
        for index, state in enumerate(states):
            if state is None:
                continue
            booked = covering.get(index, [])
            if state == "open" and len(booked) >= spot.capacity:
                pool.append(
                    (index, "reserved", max(booked, key=lambda b: b.starts_at).key)
                )
            else:
                pool.append((index, "available" if state == "open" else state, None))
        pools.append(pool)

    # A cancellation is a pair of rows. Only for one-place spots, where
    # "reserved" really means that the spot was taken.
    one_place = {spot.key for spot in data.spots if spot.capacity == 1}
    cancelled = [
        b for b in data.bookings if b.status == "cancelled" and b.spot_key in one_place
    ]
    pairs = rng.sample(cancelled, min(len(cancelled), row_count // 20))
    for booking in pairs:
        hour = (booking.starts_at, booking.starts_at + dt.timedelta(hours=1))
        data.rows.append(
            PredictionRow(
                booking.spot_key, booking.key, *hour, "reserved", booking.created_at
            )
        )
        data.rows.append(
            PredictionRow(
                booking.spot_key, None, *hour, "available", booking.cancelled_at
            )
        )

    # Every spot gets the same share of the rest. What a small pool cannot
    # fill is drawn from the other pools.
    wanted = row_count - len(data.rows)
    quota = wanted // max(len(pools), 1)
    picked: list[tuple[int, int, str, int | None]] = []
    rest: list[tuple[int, int, str, int | None]] = []
    for spot, pool in zip(data.spots, pools):
        chosen = set(rng.sample(range(len(pool)), min(quota, len(pool))))
        picked.extend((spot.key, *item) for i, item in enumerate(pool) if i in chosen)
        rest.extend((spot.key, *item) for i, item in enumerate(pool) if i not in chosen)
    picked.extend(rng.sample(rest, min(wanted - len(picked), len(rest))))

    bookings = {b.key: b for b in data.bookings}
    for spot_key, index, status, booking_key in picked:
        starts = hours[index]
        ends = starts + dt.timedelta(hours=1)
        recorded = bookings[booking_key].created_at if booking_key else ends
        data.rows.append(
            PredictionRow(spot_key, booking_key, starts, ends, status, recorded)
        )
    data.rows.sort(key=lambda r: (r.starts_at, r.recorded_at, r.spot_key))
    return data


def training_rows(data: Dataset) -> list[dict]:
    """The history with the columns of TRAINING_QUERY that the training reads."""
    spots = {spot.key: spot for spot in data.spots}
    bookings = {booking.key: booking for booking in data.bookings}
    return [
        {
            "spot_id": row.spot_key,
            "latitude": spots[row.spot_key].latitude,
            "longitude": spots[row.spot_key].longitude,
            "price": spots[row.spot_key].price,
            "spot_type": spots[row.spot_key].spot_type,
            "start_time": row.starts_at,
            "end_time": row.ends_at,
            "cancelled_at": bookings[row.booking_key].cancelled_at
            if row.booking_key
            else None,
            "status": row.status,
        }
        for row in data.rows
    ]
