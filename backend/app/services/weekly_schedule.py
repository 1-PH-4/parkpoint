from dataclasses import replace
from datetime import UTC, datetime

from app.domain.spot import DayAvailability, WeeklyAvailability
from app.repositories.spots import SpotRepository
from app.schemas.availability import AvailabilityCalendarRead, WeeklyScheduleWrite
from app.services.availability_rules import (
    WEEKDAYS,
    booking_fits_schedule,
    interval_overlaps_weekly_schedule,
    window_bounds,
)
from app.services.spot_availability import (
    AvailabilityConflict,
    get_spot_or_raise,
    read_availability_calendar,
)


async def replace_weekly_schedule(
    repository: SpotRepository,
    spot_id: int,
    payload: WeeklyScheduleWrite,
) -> AvailabilityCalendarRead:
    spot = await get_spot_or_raise(repository, spot_id, for_update=True)
    windows = tuple(
        DayAvailability(
            day=window.day,
            starts_at=window.from_time,
            ends_at=window.to_time,
        )
        for window in payload.windows
    )
    scheduled_days = {window.day for window in windows}
    blocked_dates = tuple(
        blocked
        for blocked in spot.blocked_dates
        if WEEKDAYS[blocked.weekday()] in scheduled_days
    )
    updated = replace(
        spot,
        availability=WeeklyAvailability(windows=windows),
        blocked_dates=blocked_dates,
    )

    now = datetime.now(UTC)
    for booking in spot.confirmed_bookings:
        if (
            booking.status == "confirmed"
            and booking.ends_at > now
            and not booking_fits_schedule(updated, booking)
        ):
            raise AvailabilityConflict(
                "The schedule cannot be changed because it would affect a confirmed reservation"
            )

    if any(
        WEEKDAYS[window.date.weekday()] in scheduled_days
        for window in spot.one_off_windows
    ):
        raise AvailabilityConflict(
            "Remove one-off windows before adding a weekly window for that weekday"
        )
    for window in spot.one_off_windows:
        starts_at, ends_at = window_bounds(
            window.date,
            window.starts_at,
            window.ends_at,
        )
        if interval_overlaps_weekly_schedule(updated, starts_at, ends_at):
            raise AvailabilityConflict(
                "The schedule overlaps an existing one-off window"
            )

    await repository.save(updated)
    return read_availability_calendar(updated)
