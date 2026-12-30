from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel

# Shapes of frontend/src/api/mock/ownerIncome.js, ownerReservations.js and api/ownerSpotReservations.js.


class IncomeDayRead(BaseModel):
    date: date
    amount: float


class OwnerIncomeRead(BaseModel):
    # The last seven days in Košice time, today last.
    days: list[IncomeDayRead]
    # Monday to today, and the 1st of the month to today.
    week_total: float
    month_total: float


class VehicleRead(BaseModel):
    # Only the plate is stored with a reservation for now; the rest needs the vehicles endpoints.
    name: str | None = None
    plate: str
    color: str | None = None
    photo: str | None = None


# The names of app/domain/avatar.py AVATAR_COLORS, in the same order, so the OpenAPI contract lists them.
AvatarColor = Literal[
    "indigo",
    "teal",
    "forest",
    "burgundy",
    "ocean",
    "plum",
    "slate",
    "umber",
    "emerald",
    "magenta",
]


class CustomerRead(BaseModel):
    # The owner sees "Jana H." (specification 9a, open point 25): never the full last name.
    first_name: str
    # One upper-case letter; null when the customer has no last name.
    last_initial: str | None
    # Decided by the server from the customer's id; the client only shows it.
    avatar_color: AvatarColor
    # null once the reservation ended more than 24 hours ago (specification, open point 7).
    phone: str | None


class OwnerReservationRead(BaseModel):
    id: int
    spot_id: int
    starts_at: datetime
    ends_at: datetime
    earnings: float
    vehicle: VehicleRead
    customer: CustomerRead | None
    spot_name: str
    # The owner knows the street address: street without the city, and the city separately (like OwnerSpotRead).
    address: str
    district: str
    city: str | None
    photos: list[str]


class OwnerOverviewRead(BaseModel):
    income: OwnerIncomeRead
    reservations: list[OwnerReservationRead]


class SpotReservationRead(BaseModel):
    starts_at: datetime
    ends_at: datetime
    plate: str
