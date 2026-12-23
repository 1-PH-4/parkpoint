from dataclasses import dataclass
from datetime import date, datetime, time
from typing import Literal

SpotType = Literal["outdoor", "covered"]
Weekday = Literal["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
ProviderType = Literal["business", "private"]
SpotListingStatus = Literal["active", "paused", "pending"]
OwnerEditableSpotStatus = Literal["active", "paused"]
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
    reservation_id: int | None = None
    customer_id: int | None = None
    entry_code: str | None = None
    entry_code_released: bool = False


@dataclass(frozen=True)
class Spot:
    id: int
    name: str
    latitude: float
    longitude: float
    address: str
    description: str
    entry_code: str | None
    price: float
    district: str
    spot_type: SpotType
    entry_method: EntryMethod
    max_vehicle_height_cm: int | None
    capacity: int
    provider_type: ProviderType | None
    availability: WeeklyAvailability
    photos: tuple[str, ...]
    one_off_windows: tuple[OneOffAvailability, ...] = ()
    blocked_dates: tuple[date, ...] = ()
    status: SpotListingStatus = "active"
    confirmed_bookings: tuple[ConfirmedBooking, ...] = ()
    # The municipality, next to the district (a district is not a city). None when the address lookup found none.
    city: str | None = None
    # Soft delete: the owner removed the listing, but past reservations still point to it.
    deleted: bool = False

    @property
    def street_address(self) -> str:
        """The address without its trailing city, for owner screens that show the city separately."""
        return self.address.removesuffix(f", {self.city}") if self.city else self.address

    @property
    def is_active(self) -> bool:
        return self.status == "active" and not self.deleted
