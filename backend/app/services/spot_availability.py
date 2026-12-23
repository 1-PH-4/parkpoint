from dataclasses import replace
from datetime import date, datetime

from app.domain.spot import Spot
from app.repositories.spots import SpotRepository
from app.schemas.availability import (
    AvailabilityCalendarRead,
    OneOffWindowRead,
)
from app.schemas.spot import WeeklyWindowPublic
from app.services.availability_rules import (
    LOCAL_ZONE,
    WEEKDAYS,
    overlaps_booking,
    weekly_window,
    window_bounds,
)


class SpotNotFound(Exception):
    pass


class AvailabilityConflict(Exception):
    pass


async def get_spot_or_raise(
    repository: SpotRepository,
    spot_id: int,
    *,
    for_update: bool = False,
) -> Spot:
    """for_update locks the spot for the rest of the transaction; every change
    to availability uses it, so no booking can slip in between check and save."""
    spot = await (
        repository.get_by_id_for_update(spot_id) if for_update else repository.get_by_id(spot_id)
    )
    if spot is None or spot.deleted:
        raise SpotNotFound
    return spot


def read_availability_calendar(spot: Spot) -> AvailabilityCalendarRead:
    windows_by_day = {window.day: window for window in spot.availability.windows}
    return AvailabilityCalendarRead(
        weekly_windows={
            day: (
                WeeklyWindowPublic(
                    from_time=window.starts_at.strftime("%H:%M"),
                    to_time=window.ends_at.strftime("%H:%M"),
                )
                if (window := windows_by_day.get(day)) is not None
                else None
            )
            for day in WEEKDAYS
        },
        one_off_windows=[
            OneOffWindowRead(
                date=window.date,
                from_time=window.starts_at,
                to_time=window.ends_at,
            )
            for window in sorted(
                spot.one_off_windows,
                key=lambda item: (item.date, item.starts_at),
            )
        ],
        blocked_dates=sorted(spot.blocked_dates),
    )


async def get_availability_calendar(
    repository: SpotRepository,
    spot_id: int,
) -> AvailabilityCalendarRead:
    spot = await get_spot_or_raise(repository, spot_id)
    return read_availability_calendar(spot)


async def block_weekly_window(
    repository: SpotRepository,
    spot_id: int,
    window_date: date,
) -> AvailabilityCalendarRead:
    spot = await get_spot_or_raise(repository, spot_id, for_update=True)
    if window_date < datetime.now(LOCAL_ZONE).date():
        raise AvailabilityConflict("A date in the past cannot be blocked")
    if window_date in spot.blocked_dates:
        raise AvailabilityConflict("The weekly window is already blocked")
    window = weekly_window(spot, window_date.weekday())
    if window is None:
        raise AvailabilityConflict("There is no weekly window to block on this date")

    starts_at, ends_at = window_bounds(
        window_date,
        window.starts_at,
        window.ends_at,
    )
    if overlaps_booking(spot, starts_at, ends_at):
        raise AvailabilityConflict(
            "A weekly window with a confirmed reservation cannot be blocked"
        )

    updated = replace(
        spot,
        blocked_dates=tuple(sorted((*spot.blocked_dates, window_date))),
    )
    await repository.save(updated)
    return read_availability_calendar(updated)


async def unblock_weekly_window(
    repository: SpotRepository,
    spot_id: int,
    window_date: date,
) -> AvailabilityCalendarRead:
    spot = await get_spot_or_raise(repository, spot_id, for_update=True)
    if window_date not in spot.blocked_dates:
        raise AvailabilityConflict("The weekly window is not blocked on this date")
    updated = replace(
        spot,
        blocked_dates=tuple(
            blocked for blocked in spot.blocked_dates if blocked != window_date
        ),
    )
    await repository.save(updated)
    return read_availability_calendar(updated)
