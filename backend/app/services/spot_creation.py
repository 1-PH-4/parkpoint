from math import asin, atan2, cos, degrees, radians, sin
from secrets import SystemRandom

from app.domain.spot import DayAvailability, Spot, WeeklyAvailability
from app.repositories.spots import SpotRepository
from app.schemas.spot_creation import SpotCreate

_random = SystemRandom()


def _approximate_position(latitude: float, longitude: float) -> tuple[float, float]:
    distance_m = _random.uniform(25, 80)
    angular_distance = distance_m / 6_371_000
    bearing = radians(_random.uniform(0, 360))
    latitude_radians = radians(latitude)
    longitude_radians = radians(longitude)
    approximate_latitude = asin(
        sin(latitude_radians) * cos(angular_distance)
        + cos(latitude_radians) * sin(angular_distance) * cos(bearing)
    )
    approximate_longitude = longitude_radians + atan2(
        sin(bearing) * sin(angular_distance) * cos(latitude_radians),
        cos(angular_distance) - sin(latitude_radians) * sin(approximate_latitude),
    )
    return (
        degrees(approximate_latitude),
        (degrees(approximate_longitude) + 540) % 360 - 180,
    )


async def create_spot(repository: SpotRepository, payload: SpotCreate) -> Spot:
    registered_provider_type = await repository.get_owner_provider_type()
    spot_id = await repository.get_next_id()
    approximate_latitude, approximate_longitude = _approximate_position(
        payload.latitude,
        payload.longitude,
    )
    windows = tuple(
        DayAvailability(
            day=day,
            starts_at=window.from_time,
            ends_at=window.to_time,
        )
        for day, window in payload.weekly_windows.items()
        if window is not None
    )
    status = "active" if registered_provider_type is not None else "pending"
    spot = Spot(
        id=spot_id,
        name=payload.name,
        latitude=payload.latitude,
        longitude=payload.longitude,
        approximate_latitude=approximate_latitude,
        approximate_longitude=approximate_longitude,
        address=payload.address,
        description=payload.description,
        entry_code=payload.entry_code,
        price=payload.price,
        district=payload.district,
        spot_type=payload.spot_type,
        entry_method=payload.entry_method,
        max_vehicle_height_cm=payload.max_vehicle_height_cm,
        capacity=payload.capacity,
        provider_type=registered_provider_type,
        availability=WeeklyAvailability(windows=windows),
        photos=tuple(payload.photos),
        status=status,
    )
    await repository.save_owner_spot(spot)
    return spot
