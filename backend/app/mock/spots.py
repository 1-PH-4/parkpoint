from datetime import UTC, datetime, time

from app.domain.spot import (
    ConfirmedBooking,
    DayAvailability,
    EntryMethod,
    ProviderType,
    Spot,
    SpotListingStatus,
    SpotType,
    Weekday,
    WeeklyAvailability,
)

_WEEKDAYS: tuple[Weekday, ...] = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
_PHOTO_BASE = "/mock-images/"
_MOCK_ADDRESSES = {
    1: "Hlavná 41, Košice",
    2: "Moyzesova 12, Košice",
    3: "Wuppertálska 8, Košice",
    4: "Hemerkova 3, Košice",
    5: "Jahodná 5, Košice",
    6: "Ťahanovské riadky 14, Košice",
    7: "Moyzesova 30, Košice",
    8: "Rastislavova 41, Košice",
    9: "Belá 15, Košice",
    10: "Krásna 12, Košice",
    11: "Hlavná 8, Margecany",
    12: "Boliarov 6, Košice",
    13: "Bunetice 3, Košice",
    14: "Triedenie 20, Košice",
    15: "Šaca 114, Košice",
    16: "Barca 5, Košice",
    17: "Šebastovce 27, Košice",
    18: "Pereš 9, Košice",
    19: "Nová Ves 31, Košice",
    20: "Kavečany 12, Košice",
    21: "22 Tomáša Garrigue Masaryka",
}
# Cities other than Košice, the same as `city` in frontend/src/api/mock/spots.js.
_MOCK_CITIES = {11: "Margecany", 21: "Trebišov"}
# The demo owner's listings and their descriptions, copied from frontend/src/api/mock/ownerSpots.js.
# Both are "private": the provider type belongs to the owner's account, so all of one owner's listings share it.
MOCK_OWNER_SPOT_IDS = (1, 6)
_MOCK_DESCRIPTIONS = {
    1: "Miesto je hneď pri hlavnej ulici, vjazd je voľný a značené miesta sú vpravo.",
    6: "Vjazd je cez závoru, miesto je prvé vľavo za vjazdom.",
}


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
    status: SpotListingStatus = "active",
    bookings: tuple[ConfirmedBooking, ...] = (),
    weekly_windows: tuple[tuple[Weekday, str, str], ...] = (),
    entry_code: str | None = None,
) -> Spot:
    return Spot(
        id=spot_id,
        name=name,
        latitude=latitude,
        longitude=longitude,
        address=_MOCK_ADDRESSES[spot_id],
        city=_MOCK_CITIES.get(spot_id, "Košice"),
        description=_MOCK_DESCRIPTIONS.get(
            spot_id,
            f"Private location details for listing {spot_id}.",
        ),
        entry_code=entry_code if entry_method == "code" else None,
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
                    starts_at=time.fromisoformat(window_starts_at),
                    ends_at=time.fromisoformat(window_ends_at),
                )
                for day, window_starts_at, window_ends_at in (
                    weekly_windows
                    if weekly_windows
                    else tuple(
                        (day, starts_at, ends_at)
                        for day in days
                    )
                )
            ),
        ),
        photos=tuple(f"{_PHOTO_BASE}{photo}" for photo in photos),
        status=status,
        confirmed_bookings=bookings,
    )


_MONDAY_BOOKING = _booking("2026-12-14T16:00:00", "2026-12-14T17:00:00")
_CAPACITY_BOOKING = _booking("2026-12-14T07:00:00", "2026-12-14T09:00:00")

MOCK_SPOTS = (
    _spot(
        1, "Parkovanie pri Hlavnej", "Staré Mesto", 48.7189, 21.2514,
        2.5, "outdoor", "free", 200, 2, "private", ("mon", "tue", "wed"),
        "17:00", "18:00", ("kosice-1.jpeg", "kosice-2.jpeg", "kosice-3.jpeg"),
        bookings=(_MONDAY_BOOKING,),
        weekly_windows=(
            ("mon", "17:00", "18:00"),
            ("tue", "17:00", "19:00"),
            ("wed", "17:00", "02:00"),
        ),
    ),
    _spot(
        2, "Podzemná garáž Terasa", "Terasa", 48.7124, 21.2402, 1.8,
        "covered", "barrier", 210, 3, "business", _WEEKDAYS, "06:00", "22:00",
        ("spot-02.jpg",),
        weekly_windows=(
            ("mon", "06:00", "22:00"),
            ("tue", "06:00", "22:00"),
            ("wed", "06:00", "22:00"),
            ("thu", "06:00", "22:00"),
            ("fri", "06:00", "22:00"),
            ("sat", "08:00", "20:00"),
            ("sun", "08:00", "20:00"),
        ),
    ),
    _spot(
        3, "Parkovisko na KVP", "KVP", 48.7058, 21.2266, 0.8, "outdoor",
        "code", None, 1, "private", ("mon", "tue", "wed", "thu", "fri"),
        "07:00", "16:00", ("spot-03.jpg",), bookings=(_CAPACITY_BOOKING,),
        entry_code="4829",
        weekly_windows=(
            ("mon", "07:00", "16:00"),
            ("tue", "07:00", "16:00"),
            ("wed", "07:00", "16:00"),
            ("thu", "07:00", "16:00"),
            ("fri", "07:00", "14:00"),
        ),
    ),
    _spot(
        4, "Dvor na Juhu", "Juh", 48.6984, 21.2633, 1.2, "outdoor",
        "free", 195, 2, "private", ("mon", "tue", "wed", "thu", "fri"),
        "08:00", "15:30", ("spot-04.jpg",),
        weekly_windows=(
            ("mon", "08:00", "15:30"),
            ("tue", "08:00", "15:30"),
            ("wed", "08:00", "12:00"),
            ("thu", "08:00", "15:30"),
            ("fri", "08:00", "15:30"),
        ),
    ),
    _spot(
        5, "Garáž Nad jazerom", "Nad jazerom", 48.7075, 21.2816, 1.5,
        "covered", "code", 185, 4, "business", _WEEKDAYS, "18:00", "07:00",
        ("spot-05.jpg",), entry_code="6612",
    ),
    _spot(
        6, "Miesto v Ťahanovciach", "Ťahanovce", 48.754, 21.2985, 0.6,
        "outdoor", "barrier", None, 1, "private", ("mon", "sat", "sun"), "09:00",
        "20:00", ("spot-06.jpg", "spot-06-2.jpg"),
        weekly_windows=(
            ("mon", "09:00", "15:00"),
            ("sat", "09:00", "20:00"),
            ("sun", "09:00", "20:00"),
        ),
    ),
    _spot(
        7, "Garáž na Západe", "Západ", 48.7199, 21.2287, 1.0, "covered",
        "code", 220, 2, "business", ("mon", "tue", "wed", "thu", "fri"),
        "07:30", "17:00", ("spot-07.jpg",), entry_code="7340",
    ),
    _spot(
        8, "Parkovisko na Furči", "Furča", 48.7535, 21.2689, 0.9,
        "outdoor", "barrier", None, 1, "private", _WEEKDAYS, "08:00", "20:00",
        ("spot-08.jpg",),
        weekly_windows=(
            ("mon", "08:00", "20:00"),
            ("tue", "08:00", "20:00"),
            ("wed", "08:00", "20:00"),
            ("thu", "08:00", "20:00"),
            ("fri", "08:00", "20:00"),
            ("sat", "10:00", "22:00"),
            ("sun", "10:00", "22:00"),
        ),
    ),
    _spot(
        9, "Dvor v Košickej Belej", "Košická Belá", 48.8, 21.117, 0.5,
        "outdoor", "free", None, 1, "private", ("fri", "sat", "sun"),
        "10:00", "18:00", ("spot-09.jpg",),
    ),
    _spot(
        10, "Garáž v Krásnej", "Krásna", 48.6725, 21.3188, 1.1,
        "covered", "code", 200, 2, "business", ("mon", "wed", "fri"),
        "06:30", "14:30", ("spot-10.jpg",), entry_code="1180",
    ),
    _spot(
        11, "Parkovisko u Marečka", "Margecany", 48.8947, 21.0074,
        0.7, "outdoor", "key_or_chip", None, 2, "private", _WEEKDAYS,
        "07:00", "19:00", ("margecany-1.jpeg", "margecany-2.jpeg"),
    ),
    _spot(
        12, "Dvor v Boliarove", "Boliarov", 48.8002, 21.4302, 0.5,
        "outdoor", "free", None, 1, "private", ("sat", "sun"), "08:00",
        "22:00", ("spot-12.jpg",), status="paused",
    ),
    _spot(
        13, "Prístrešok v Buneticiach", "Bunetice", 48.8602, 21.3941,
        0.6, "covered", "key_or_chip", 250, 1, "private",
        ("mon", "tue", "wed", "thu", "fri"), "06:00", "18:00",
        ("bunetice-1.jpg",),
    ),
    _spot(
        14, "Garáž na Severe", "Sever", 48.7344, 21.2508, 2.0,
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
        "17:00", "23:00", ("spot-16.jpg",), entry_code="5231",
    ),
    _spot(
        17, "Dvor v Šebastovciach", "Šebastovce", 48.6826, 21.2921, 0.8,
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
        20, "Prístrešok v Kavečanoch", "Kavečany", 48.7639, 21.225, 1.0,
        "covered", "code", 220, 1, "private", ("mon", "tue", "wed", "thu", "fri"),
        "07:00", "15:00", ("spot-20.jpg",), entry_code="3374",
    ),
    _spot(
        # Legacy demo facility; its dimensions intentionally exceed creation limits.
        21, "Tu to všetko začalo", "Trebišov", 48.627532077, 21.708976259,
        6.7, "outdoor", "barrier", 670, 67, "business", _WEEKDAYS,
        "06:00", "22:00", ("corkov_dom.jpeg",),
        weekly_windows=(
            ("mon", "06:00", "22:00"),
            ("tue", "06:00", "22:00"),
            ("wed", "06:00", "22:00"),
            ("thu", "06:00", "22:00"),
            ("fri", "06:00", "22:00"),
            ("sat", "08:00", "20:00"),
            ("sun", "08:00", "20:00"),
        ),
    ),
)
