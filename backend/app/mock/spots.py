import secrets
from datetime import UTC, datetime, time
from math import asin, atan2, cos, pi, radians, sin

from app.domain.spot import (
    ConfirmedBooking,
    DayAvailability,
    EntryMethod,
    ProviderType,
    Spot,
    SpotType,
    Weekday,
    WeeklyAvailability,
)

_WEEKDAYS: tuple[Weekday, ...] = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
_EARTH_RADIUS_M = 6_371_000
_PHOTO_BASE = "/src/api/mock/images/"


def approximate_position(latitude: float, longitude: float) -> tuple[float, float]:
    offset_m = 10 + secrets.randbelow(9001) / 100
    bearing = radians(secrets.randbelow(36000) / 100)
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
    return lat2 * 180 / pi, lon2 * 180 / pi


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
    entry_method: EntryMethod,
    height_cm: int | None,
    capacity: int,
    provider_type: ProviderType,
    days: tuple[Weekday, ...],
    starts_at: str,
    ends_at: str,
    photos: tuple[str, ...],
    *,
    active: bool = True,
    bookings: tuple[ConfirmedBooking, ...] = (),
) -> Spot:
    approximate_latitude, approximate_longitude = approximate_position(
        latitude,
        longitude,
    )
    return Spot(
        id=spot_id,
        name=name,
        latitude=latitude,
        longitude=longitude,
        approximate_latitude=approximate_latitude,
        approximate_longitude=approximate_longitude,
        address=f"Private address for listing {spot_id}, Košice",
        description=f"Private location details for listing {spot_id}.",
        entry_code=f"ENTRY-{spot_id:04d}",
        price=price,
        district=district,
        spot_type=spot_type,
        entry_method=entry_method,
        max_vehicle_height_cm=height_cm,
        capacity=capacity,
        provider_type=provider_type,
        availability=WeeklyAvailability(
            windows=tuple(
                DayAvailability(
                    day=day,
                    starts_at=time.fromisoformat(starts_at),
                    ends_at=time.fromisoformat(ends_at),
                )
                for day in days
            ),
        ),
        photos=tuple(f"{_PHOTO_BASE}{photo}" for photo in photos),
        is_active=active,
        confirmed_bookings=bookings,
    )


_MONDAY_BOOKING = _booking("2026-12-14T16:00:00", "2026-12-14T17:00:00")
_CAPACITY_BOOKING = _booking("2026-12-14T07:00:00", "2026-12-14T09:00:00")

MOCK_SPOTS = (
    _spot(
        1, "Parkovanie pri Hlavnej", "Staré Mesto", 48.719040547, 21.251247102,
        2.5, "covered", "code", 200, 2, "business", ("mon", "tue", "wed"),
        "17:00", "18:00", ("kosice-1.jpeg", "kosice-2.jpeg", "kosice-3.jpeg"),
        bookings=(_MONDAY_BOOKING,),
    ),
    _spot(
        2, "Podzemná garáž Terasa", "Terasa", 48.712271, 21.240005, 1.8,
        "covered", "barrier", 210, 3, "business", _WEEKDAYS, "06:00", "22:00",
        ("spot-02.jpg",),
    ),
    _spot(
        3, "Parkovisko na KVP", "KVP", 48.705538, 21.226457, 0.8, "outdoor",
        "free", None, 1, "private", ("mon", "tue", "wed", "thu", "fri"),
        "07:00", "16:00", ("spot-03.jpg",), bookings=(_CAPACITY_BOOKING,),
    ),
    _spot(
        4, "Dvor na Juhu", "Juh", 48.698324, 21.263235, 1.2, "outdoor",
        "free", 195, 2, "private", ("mon", "tue", "wed", "thu", "fri"),
        "08:00", "15:30", ("spot-04.jpg",),
    ),
    _spot(
        5, "Garáž Nad jazerom", "Nad jazerom", 48.707405, 21.281518, 1.5,
        "covered", "code", 185, 4, "business", _WEEKDAYS, "18:00", "07:00",
        ("spot-05.jpg",),
    ),
    _spot(
        6, "Miesto v Ťahanovciach", "Ťahanovce", 48.754, 21.2985, 0.6,
        "outdoor", "barrier", None, 1, "private", ("sat", "sun"), "09:00",
        "20:00", ("spot-06.jpg",),
    ),
    _spot(
        7, "Garáž na Západe", "Západ", 48.719919, 21.228723, 1.0, "covered",
        "code", 220, 2, "business", ("mon", "tue", "wed", "thu", "fri"),
        "07:30", "17:00", ("spot-07.jpg",),
    ),
    _spot(
        8, "Parkovisko na Furči", "Furča", 48.75346, 21.268885, 0.9,
        "outdoor", "barrier", None, 1, "private", _WEEKDAYS, "08:00", "20:00",
        ("spot-08.jpg",),
    ),
    _spot(
        9, "Dvor v Košickej Belej", "Košická Belá", 48.8, 21.117, 0.5,
        "outdoor", "free", None, 1, "private", ("fri", "sat", "sun"),
        "10:00", "18:00", ("spot-09.jpg",),
    ),
    _spot(
        10, "Garáž v Krásnej", "Krásna", 48.672498, 21.318791, 1.1,
        "covered", "code", 200, 2, "business", ("mon", "wed", "fri"),
        "06:30", "14:30", ("spot-10.jpg",),
    ),
    _spot(
        11, "Parkovisko u Marečka", "Margecany", 48.894694183, 21.007444415,
        0.7, "outdoor", "key_or_chip", None, 2, "private", _WEEKDAYS,
        "07:00", "19:00", ("margecany-1.jpeg", "margecany-2.jpeg"),
    ),
    _spot(
        12, "Dvor v Boliarove", "Boliarov", 48.8002, 21.43024, 0.5,
        "outdoor", "free", None, 1, "private", ("sat", "sun"), "08:00",
        "22:00", ("spot-12.jpg",), active=False,
    ),
    _spot(
        13, "Prístrešok v Buneticiach", "Bunetice", 48.860195282, 21.394133982,
        0.6, "covered", "key_or_chip", 250, 1, "private",
        ("mon", "tue", "wed", "thu", "fri"), "06:00", "18:00",
        ("bunetice-1.jpg",),
    ),
    _spot(
        14, "Garáž na Severe", "Sever", 48.734419, 21.250848, 2.0,
        "covered", "barrier", 205, 3, "business", _WEEKDAYS, "00:00", "23:30",
        ("spot-14.jpg",),
    ),
    _spot(
        15, "Parkovisko v Šaci", "Šaca", 48.648, 21.202, 0.7, "outdoor",
        "free", None, 1, "private", ("tue", "thu"), "09:00", "17:00",
        ("spot-15.jpg",),
    ),
    _spot(
        16, "Garáž v Barci", "Barca", 48.673, 21.252, 1.3, "covered",
        "code", 190, 2, "business", ("mon", "tue", "wed", "thu", "fri"),
        "17:00", "23:00", ("spot-16.jpg",),
    ),
    _spot(
        17, "Dvor v Šebastovciach", "Šebastovce", 48.68262, 21.292064, 0.8,
        "outdoor", "doorman", 220, 1, "private", ("mon", "tue", "thu", "fri"),
        "08:30", "16:30", ("spot-17.jpg",),
    ),
    _spot(
        18, "Dvor v Pereši", "Pereš", 48.729, 21.213, 0.9, "outdoor",
        "visitor_registration", None, 1, "private", _WEEKDAYS, "19:00", "06:30",
        ("spot-18.jpg",),
    ),
    _spot(
        19, "Garáž v Košickej Novej Vsi", "Košická Nová Ves", 48.744, 21.284,
        1.4, "covered", "barrier", 210, 2, "business", ("thu", "fri", "sat"),
        "12:00", "21:00", ("spot-19.jpg",),
    ),
    _spot(
        20, "Prístrešok v Kavečanoch", "Kavečany", 48.763907, 21.224955, 1.0,
        "covered", "code", 220, 1, "private", ("mon", "tue", "wed", "thu", "fri"),
        "07:00", "15:00", ("spot-20.jpg",),
    ),
)
