from dataclasses import dataclass
from datetime import date, datetime, time
from typing import Literal

SpotType = Literal["outdoor", "covered"]
Weekday = Literal["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
ProviderType = Literal["business", "private"]
EntryMethod = Literal[
    "barrier",
    "free",
    "code",
    "key_or_chip",
    "doorman",
    "visitor_registration",
]


@dataclass(frozen=True)
class DayAvailability:
    day: Weekday
    starts_at: time
    ends_at: time


@dataclass(frozen=True)
class WeeklyAvailability:
    windows: tuple[DayAvailability, ...]


@dataclass(frozen=True)
class OneOffAvailability:
    date: date
    starts_at: time
    ends_at: time


@dataclass(frozen=True)
class ConfirmedBooking:
    starts_at: datetime
    ends_at: datetime
    status: str = "confirmed"


@dataclass(frozen=True)
class Spot:
    id: int
    name: str
    latitude: float
    longitude: float
    approximate_latitude: float
    approximate_longitude: float
    address: str
    description: str
    entry_code: str | None
    price: float
    district: str
    spot_type: SpotType
    entry_method: EntryMethod
    max_vehicle_height_cm: int | None
    capacity: int
    provider_type: ProviderType
    availability: WeeklyAvailability
    photos: tuple[str, ...]
    one_off_windows: tuple[OneOffAvailability, ...] = ()
    blocked_dates: tuple[date, ...] = ()
    is_active: bool = True
    confirmed_bookings: tuple[ConfirmedBooking, ...] = ()
