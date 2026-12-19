from datetime import UTC, datetime, timedelta

from app.domain.geo import haversine_m
from app.domain.spot import Spot
from app.repositories.spots import SpotRepository
from app.schemas.nearby import NearbySpotQuery
from app.schemas.spot import SpotPublic
from app.services.availability_rules import is_scheduled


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
        if not is_scheduled(spot, slot_start):
            return False
        if not is_scheduled(spot, slot_end - timedelta(microseconds=1)):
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
