from datetime import UTC, date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from app.domain.spot import ConfirmedBooking, DayAvailability, Spot

LOCAL_ZONE = ZoneInfo("Europe/Bratislava")
WEEKDAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
STEP = timedelta(minutes=30)


def window_bounds(
    window_date: date,
    starts_at: time,
    ends_at: time,
) -> tuple[datetime, datetime]:
    start = datetime.combine(window_date, starts_at, tzinfo=LOCAL_ZONE)
    # An end at or before the start is on the next day. Equal times reach here only as "00:00" to "00:00"
    # (the schemas reject other equal pairs), which is the whole calendar day.
    end_date = window_date + timedelta(days=1) if ends_at <= starts_at else window_date
    end = datetime.combine(end_date, ends_at, tzinfo=LOCAL_ZONE)
    return start.astimezone(UTC), end.astimezone(UTC)


def overlaps_booking(
    spot: Spot,
    starts_at: datetime,
    ends_at: datetime,
) -> bool:
    now = datetime.now(UTC)
    return any(
        booking.status == "confirmed"
        and booking.ends_at > now
        and booking.starts_at < ends_at
        and booking.ends_at > starts_at
        for booking in spot.confirmed_bookings
    )


def _window_covers_from_start(local: datetime, starts_at: time, ends_at: time) -> bool:
    minute = local.hour * 60 + local.minute + local.second / 60
    start = starts_at.hour * 60 + starts_at.minute
    end = ends_at.hour * 60 + ends_at.minute
    if end > start:
        return start <= minute < end
    # Overnight window, or "00:00" to "00:00" (start 0), which covers the whole day.
    return minute >= start


def _window_covers_overnight_tail(
    local: datetime,
    starts_at: time,
    ends_at: time,
) -> bool:
    return (
        ends_at < starts_at
        and local.hour * 60 + local.minute + local.second / 60
        < ends_at.hour * 60 + ends_at.minute
    )


def weekly_window(spot: Spot, weekday: int) -> DayAvailability | None:
    day = WEEKDAYS[weekday]
    return next(
        (window for window in spot.availability.windows if window.day == day),
        None,
    )


def _is_weekly_scheduled(spot: Spot, local: datetime) -> bool:
    today = local.date()
    current = weekly_window(spot, local.weekday())
    if (
        current is not None
        and today not in spot.blocked_dates
        and _window_covers_from_start(local, current.starts_at, current.ends_at)
    ):
        return True

    previous_date = today - timedelta(days=1)
    previous = weekly_window(spot, previous_date.weekday())
    return bool(
        previous is not None
        and previous_date not in spot.blocked_dates
        and _window_covers_overnight_tail(
            local,
            previous.starts_at,
            previous.ends_at,
        )
    )


def _is_one_off_scheduled(spot: Spot, local: datetime) -> bool:
    today = local.date()
    previous_date = today - timedelta(days=1)
    for window in spot.one_off_windows:
        if window.date == today and _window_covers_from_start(
            local,
            window.starts_at,
            window.ends_at,
        ):
            return True
        if window.date == previous_date and _window_covers_overnight_tail(
            local,
            window.starts_at,
            window.ends_at,
        ):
            return True
    return False


def is_scheduled(spot: Spot, instant: datetime) -> bool:
    local = instant.astimezone(LOCAL_ZONE)
    return _is_weekly_scheduled(spot, local) or _is_one_off_scheduled(spot, local)


def interval_is_scheduled(
    spot: Spot,
    starts_at: datetime,
    ends_at: datetime,
) -> bool:
    slot_start = starts_at
    while slot_start < ends_at:
        slot_end = min(slot_start + STEP, ends_at)
        if not is_scheduled(spot, slot_start):
            return False
        if not is_scheduled(spot, slot_end - timedelta(microseconds=1)):
            return False
        slot_start = slot_end
    return True


def interval_overlaps_weekly_schedule(
    spot: Spot,
    starts_at: datetime,
    ends_at: datetime,
) -> bool:
    instant = starts_at
    while instant < ends_at:
        if _is_weekly_scheduled(spot, instant.astimezone(LOCAL_ZONE)):
            return True
        instant += STEP
    return False


def booking_fits_schedule(spot: Spot, booking: ConfirmedBooking) -> bool:
    return interval_is_scheduled(
        spot,
        booking.starts_at.astimezone(UTC),
        booking.ends_at.astimezone(UTC),
    )
