from datetime import UTC, datetime, timedelta
from math import floor

from app.domain.geo import haversine_m
from app.domain.spot import Spot
from app.domain.timezone import bratislava_timezone
from app.repositories.spots import SpotRepository
from app.schemas.nearby import NearbySpotQuery
from app.schemas.spot import NearbySpotResult, SpotPublic

_LOCAL_ZONE = bratislava_timezone()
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
    start = spot.availability.starts_at.hour * 60 + spot.availability.starts_at.minute
    end = spot.availability.ends_at.hour * 60 + spot.availability.ends_at.minute
    weekdays = {_WEEKDAY_INDEX[day] for day in spot.availability.days}

    if end > start:
        return local.weekday() in weekdays and start <= minute < end

    if end < start:
        previous_day = (local.weekday() - 1) % 7
        return (
            local.weekday() in weekdays
            and minute >= start
        ) or (
            previous_day in weekdays
            and minute < end
        )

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


def _rounded_distance_m(distance: float) -> int:
    return floor(distance / 10 + 0.5) * 10


async def search_nearby_spots(
    repository: SpotRepository,
    query: NearbySpotQuery,
) -> list[NearbySpotResult]:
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

    results = []
    for spot in candidates:
        center_distance = haversine_m(
            query.center_latitude,
            query.center_longitude,
            spot.approximate_latitude,
            spot.approximate_longitude,
        )
        customer_distance = None
        if (
            query.customer_latitude is not None
            and query.customer_longitude is not None
        ):
            customer_distance = _rounded_distance_m(
                haversine_m(
                    query.customer_latitude,
                    query.customer_longitude,
                    spot.approximate_latitude,
                    spot.approximate_longitude,
                )
            )
        results.append(
            (
                center_distance,
                spot.id,
                NearbySpotResult(
                    spot=SpotPublic.from_domain(spot),
                    distance_m=customer_distance,
                ),
            )
        )

    results.sort(key=lambda result: (result[0], result[1]))
    return [result[2] for result in results[: query.limit]]
