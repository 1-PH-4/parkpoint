from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

from app.domain.geo import haversine_m
from app.domain.spot import Spot
from app.repositories.spots import SpotRepository
from app.schemas.nearby import NearbySpotQuery
from app.schemas.spot import SpotPublic

_LOCAL_ZONE = ZoneInfo("Europe/Bratislava")
_WEEKDAY_INDEX = {
    "mon": 0,
    "tue": 1,
    "wed": 2,
    "thu": 3,
    "fri": 4,
    "sat": 5,
    "sun": 6,
}


def _is_scheduled(spot: Spot, instant: datetime) -> bool:
    local = instant.astimezone(_LOCAL_ZONE)
    minute = local.hour * 60 + local.minute + local.second / 60
    schedules = {
        _WEEKDAY_INDEX[window.day]: window
        for window in spot.availability.windows
    }
    today = local.weekday()
    current_window = schedules.get(today)
    if current_window:
        start = current_window.starts_at.hour * 60 + current_window.starts_at.minute
        end = current_window.ends_at.hour * 60 + current_window.ends_at.minute
        if end > start and start <= minute < end:
            return True
        if end < start and minute >= start:
            return True

    previous_day = (today - 1) % 7
    previous_window = schedules.get(previous_day)
    if previous_window is not None:
        start = previous_window.starts_at.hour * 60 + previous_window.starts_at.minute
        end = previous_window.ends_at.hour * 60 + previous_window.ends_at.minute
        if end < start and minute < end:
            return True

    return False


def is_spot_available(spot: Spot, start: datetime, end: datetime) -> bool:
    if start.utcoffset() is None or end.utcoffset() is None:
        raise ValueError("Availability datetimes must be timezone-aware")

    start_utc = start.astimezone(UTC)
    end_utc = end.astimezone(UTC)
    if end_utc <= start_utc:
        return False

    slot_start = start_utc
    while slot_start < end_utc:
        slot_end = min(slot_start + timedelta(minutes=30), end_utc)
        if not _is_scheduled(spot, slot_start):
            return False
        if not _is_scheduled(spot, slot_end - timedelta(microseconds=1)):
            return False

        overlapping_bookings = sum(
            booking.status == "confirmed"
            and booking.starts_at < slot_end
            and booking.ends_at > slot_start
            for booking in spot.confirmed_bookings
        )
        if overlapping_bookings >= spot.capacity:
            return False

        slot_start = slot_end

    return True


async def search_nearby_spots(
    repository: SpotRepository,
    query: NearbySpotQuery,
) -> list[SpotPublic]:
    candidates = await repository.find_candidates(
        center_latitude=query.center_latitude,
        center_longitude=query.center_longitude,
        radius_m=query.radius_m,
        price_from=query.price_from,
        price_to=query.price_to,
        spot_type=query.spot_type,
        vehicle_height_cm=query.vehicle_height_cm,
    )

    if query.start is not None and query.end is not None:
        candidates = [
            spot
            for spot in candidates
            if is_spot_available(spot, query.start, query.end)
        ]

    results = [
        (
            haversine_m(
                query.center_latitude,
                query.center_longitude,
                spot.approximate_latitude,
                spot.approximate_longitude,
            ),
            spot.id,
            SpotPublic.from_domain(spot),
        )
        for spot in candidates
    ]

    results.sort(key=lambda result: (result[0], result[1]))
    return [result[2] for result in results[: query.limit]]
