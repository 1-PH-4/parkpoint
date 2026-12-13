from datetime import UTC, datetime, time
from math import asin, atan2, cos, radians, sin

from app.domain.spot import (
    ConfirmedBooking,
    Spot,
    SpotType,
    Weekday,
    WeeklyAvailability,
)

_WEEKDAYS: tuple[Weekday, ...] = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
_EARTH_RADIUS_M = 6_371_000


def approximate_position(
    latitude: float,
    longitude: float,
    spot_id: int,
) -> tuple[float, float]:
    offset_m = 25 + (spot_id * 17 % 66)
    bearing = radians(spot_id * 137.507764 % 360)
    angular_distance = offset_m / _EARTH_RADIUS_M
    lat1 = radians(latitude)
    lon1 = radians(longitude)
    lat2 = asin(
        sin(lat1) * cos(angular_distance)
        + cos(lat1) * sin(angular_distance) * cos(bearing)
    )
    lon2 = lon1 + atan2(
        sin(bearing) * sin(angular_distance) * cos(lat1),
        cos(angular_distance) - sin(lat1) * sin(lat2),
    )
    return lat2 * 180 / 3.141592653589793, lon2 * 180 / 3.141592653589793


def _booking(start: str, end: str) -> ConfirmedBooking:
    return ConfirmedBooking(
        starts_at=datetime.fromisoformat(start).replace(tzinfo=UTC),
        ends_at=datetime.fromisoformat(end).replace(tzinfo=UTC),
    )


def _spot(
    spot_id: int,
    name: str,
    district: str,
    latitude: float,
    longitude: float,
    price: float,
    spot_type: SpotType,
    height_cm: int | None,
    capacity: int,
    days: tuple[Weekday, ...],
    starts_at: str,
    ends_at: str,
    *,
    active: bool = True,
    bookings: tuple[ConfirmedBooking, ...] = (),
) -> Spot:
    approximate_latitude, approximate_longitude = approximate_position(
        latitude,
        longitude,
        spot_id,
    )
    return Spot(
        id=spot_id,
        name=name,
        latitude=latitude,
        longitude=longitude,
        approximate_latitude=approximate_latitude,
        approximate_longitude=approximate_longitude,
        address=f"Demo street {spot_id}, Košice",
        description=f"Private location details for listing {spot_id}.",
        entry_code=f"ENTRY-{spot_id:04d}",
        price=price,
        district=district,
        spot_type=spot_type,
        entry_method="barrier" if spot_type == "covered" else "free",
        max_vehicle_height_cm=height_cm,
        capacity=capacity,
        provider_type="business" if spot_id % 2 else "private",
        availability=WeeklyAvailability(
            days=days,
            starts_at=time.fromisoformat(starts_at),
            ends_at=time.fromisoformat(ends_at),
        ),
        photos=(),
        is_active=active,
        confirmed_bookings=bookings,
    )


_MONDAY_BOOKING = _booking("2026-12-14T16:00:00", "2026-12-14T17:00:00")
_CAPACITY_BOOKING = _booking("2026-12-14T07:00:00", "2026-12-14T09:00:00")

MOCK_SPOTS = (
    _spot(
        1, "Parkovanie pri centre", "Staré Mesto", 48.7190, 21.2512, 2.50,
        "covered", 200, 2, ("mon", "tue", "wed"), "17:00", "22:00",
        bookings=(_MONDAY_BOOKING,),
    ),
    _spot(
        2, "Garáž na Terase", "Terasa", 48.7123, 21.2400, 1.80,
        "covered", 210, 3, _WEEKDAYS, "06:00", "22:00",
    ),
    _spot(
        3, "Parkovisko na KVP", "KVP", 48.7055, 21.2265, 0.80,
        "outdoor", None, 1, ("mon", "tue", "wed", "thu", "fri"), "07:00", "16:00",
        bookings=(_CAPACITY_BOOKING,),
    ),
    _spot(
        4, "Dvor na Juhu", "Juh", 48.6983, 21.2632, 1.20,
        "outdoor", 195, 2, ("mon", "tue", "wed", "thu", "fri"), "08:00", "15:30",
    ),
    _spot(
        5, "Garáž pri jazere", "Nad jazerom", 48.7074, 21.2815, 1.50,
        "covered", 185, 4, _WEEKDAYS, "18:00", "07:00",
    ),
    _spot(
        6, "Parkovanie na Ťahanovciach", "Ťahanovce", 48.7540, 21.2985, 0.60,
        "outdoor", None, 1, ("sat", "sun"), "09:00", "20:00",
    ),
    _spot(
        7, "Garáž na Západe", "Západ", 48.7199, 21.2287, 1.00,
        "covered", 220, 2, ("mon", "tue", "wed", "thu", "fri"), "07:30", "17:00",
    ),
    _spot(
        8, "Parkovisko na Furči", "Furča", 48.7535, 21.2689, 0.90,
        "outdoor", None, 1, _WEEKDAYS, "08:00", "20:00",
    ),
    _spot(
        9, "Miesto pri parku", "Sever", 48.7344, 21.2508, 2.00,
        "covered", 205, 3, _WEEKDAYS, "00:00", "23:30",
    ),
    _spot(
        10, "Garáž v Krásnej", "Krásna", 48.6725, 21.3188, 1.10,
        "covered", 200, 2, ("mon", "wed", "fri"), "06:30", "14:30",
    ),
    _spot(
        11, "Parkovanie v Barci", "Barca", 48.6730, 21.2520, 1.30,
        "covered", 190, 2, ("mon", "tue", "wed", "thu", "fri"), "17:00", "23:00",
    ),
    _spot(
        12, "Dvor v Pereši", "Pereš", 48.7290, 21.2130, 0.90,
        "outdoor", None, 1, _WEEKDAYS, "19:00", "06:30", active=False,
    ),
)
