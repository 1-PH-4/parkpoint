from dataclasses import replace
from datetime import date, datetime

from app.domain.spot import OneOffAvailability
from app.repositories.spots import SpotRepository
from app.schemas.availability import AvailabilityCalendarRead, OneOffWindowWrite
from app.services.availability_rules import (
    LOCAL_ZONE,
    interval_overlaps_weekly_schedule,
    overlaps_booking,
    weekly_window,
    window_bounds,
)
from app.services.spot_availability import (
    AvailabilityConflict,
    get_spot_or_raise,
    read_availability_calendar,
)


async def add_one_off_window(
    repository: SpotRepository,
    spot_id: int,
    payload: OneOffWindowWrite,
) -> AvailabilityCalendarRead:
    spot = await get_spot_or_raise(repository, spot_id, for_update=True)
    if payload.date < datetime.now(LOCAL_ZONE).date():
        raise AvailabilityConflict("A one-off window cannot be added in the past")
    if payload.date in spot.blocked_dates:
        raise AvailabilityConflict(
            "A one-off window cannot be added on a date with a blocked weekly window"
        )
    if any(window.date == payload.date for window in spot.one_off_windows):
        raise AvailabilityConflict("A one-off window already exists for this date")
    if weekly_window(spot, payload.date.weekday()) is not None:
        raise AvailabilityConflict(
            "A one-off window can only be added on a weekday without a weekly window"
        )

    starts_at, ends_at = window_bounds(
        payload.date,
        payload.from_time,
        payload.to_time,
    )
    if interval_overlaps_weekly_schedule(spot, starts_at, ends_at):
        raise AvailabilityConflict("A one-off window cannot overlap a weekly window")
    if overlaps_booking(spot, starts_at, ends_at):
        raise AvailabilityConflict(
            "A one-off window cannot overlap a confirmed reservation"
        )
    for window in spot.one_off_windows:
        existing_start, existing_end = window_bounds(
            window.date,
            window.starts_at,
            window.ends_at,
        )
        if existing_start < ends_at and existing_end > starts_at:
            raise AvailabilityConflict("One-off windows cannot overlap")

    updated = replace(
        spot,
        one_off_windows=spot.one_off_windows
        + (
            OneOffAvailability(
                date=payload.date,
                starts_at=payload.from_time,
                ends_at=payload.to_time,
            ),
        ),
    )
    await repository.save(updated)
    return read_availability_calendar(updated)


async def remove_one_off_window(
    repository: SpotRepository,
    spot_id: int,
    window_date: date,
) -> AvailabilityCalendarRead:
    spot = await get_spot_or_raise(repository, spot_id, for_update=True)
    window = next(
        (item for item in spot.one_off_windows if item.date == window_date),
        None,
    )
    if window is None:
        raise AvailabilityConflict("No one-off window exists for this date")
    starts_at, ends_at = window_bounds(
        window.date,
        window.starts_at,
        window.ends_at,
    )
    if overlaps_booking(spot, starts_at, ends_at):
        raise AvailabilityConflict(
            "A one-off window with a confirmed reservation cannot be removed"
        )

    updated = replace(
        spot,
        one_off_windows=tuple(
            item for item in spot.one_off_windows if item.date != window_date
        ),
    )
    await repository.save(updated)
    return read_availability_calendar(updated)
