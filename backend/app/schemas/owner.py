from datetime import date, datetime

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


class CustomerRead(BaseModel):
    first_name: str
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
