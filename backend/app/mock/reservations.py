from datetime import UTC, date, datetime, timedelta
from zoneinfo import ZoneInfo

from app.domain.pricing import booking_price
from app.domain.reservation import Reservation
from app.domain.spot import Spot

LOCAL_ZONE = ZoneInfo("Europe/Bratislava")
WEEKDAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
# (customer id, plate) of the customers in mock/customers.py, plates from frontend/src/api/mock/ownerReservations.js.
_DEMO_GUESTS = ((2, "KE 412 BC"), (3, "KE 907 DH"), (4, "KE 233 LM"))
_DAYS_BACK = 31
_DAYS_AHEAD = 7


def demo_owner_reservations(
    spots: tuple[Spot, ...],
    owner_spot_ids: tuple[int, ...],
    now: datetime,
) -> tuple[Reservation, ...]:
    """Demo reservations at the demo owner's spots, around `now`, so the owner overview has data.

    Every second day with a weekly window gets a one-hour reservation at the window's start, from a month back
    to a week ahead. They always fit the schedule, so the owner can still edit the calendar around them.
    """
    today = now.astimezone(LOCAL_ZONE).date()
    reservations: list[Reservation] = []
    for offset in range(-_DAYS_BACK, _DAYS_AHEAD + 1):
        day = today + timedelta(days=offset)
        for spot in spots:
            if spot.id not in owner_spot_ids or (offset + spot.id) % 2:
                continue
            reservation = _reservation(spot, day, len(reservations) + 1)
            if reservation is not None:
                reservations.append(reservation)
    return tuple(reservations)


def _reservation(spot: Spot, day: date, reservation_id: int) -> Reservation | None:
    window = next(
        (item for item in spot.availability.windows if item.day == WEEKDAYS[day.weekday()]),
        None,
    )
    if window is None:
        return None
    starts_at = datetime.combine(day, window.starts_at, tzinfo=LOCAL_ZONE).astimezone(UTC)
    ends_at = starts_at + timedelta(hours=1)
    customer_id, plate = _DEMO_GUESTS[reservation_id % len(_DEMO_GUESTS)]
    owner_earnings, amount = booking_price(spot.price, 60)
    return Reservation(
        id=reservation_id,
        spot_id=spot.id,
        customer_id=customer_id,
        starts_at=starts_at,
        ends_at=ends_at,
        vehicle_plate=plate,
        amount=amount,
        attempt_id=f"demo-{reservation_id}",
        paid_at=starts_at - timedelta(days=1),
        paid_late=False,
        entry_code=None,
        owner_earnings=owner_earnings,
    )
