from datetime import UTC, datetime
from typing import Literal
from zoneinfo import ZoneInfo

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.domain.reservation import Reservation
from app.domain.spot import Spot

# Times in responses carry the Europe/Bratislava offset ("2026-12-15T08:00:00+01:00", "+02:00" in summer), so the
# date and clock time in the string are what the customer sees in Košice. Input may use any offset.
LOCAL_TIMEZONE = ZoneInfo("Europe/Bratislava")


class ReservationCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    spot_id: int = Field(gt=0)
    starts_at: datetime
    ends_at: datetime
    vehicle_plate: str = Field(min_length=1, max_length=32)
    attempt_id: str = Field(min_length=1, max_length=128)

    @field_validator("starts_at", "ends_at")
    @classmethod
    def require_aware_datetime(cls, value: datetime) -> datetime:
        if value.utcoffset() is None:
            raise ValueError("Datetime must include a timezone offset")
        return value.astimezone(UTC)

    @model_validator(mode="after")
    def validate_interval(self) -> "ReservationCreate":
        if self.ends_at <= self.starts_at:
            raise ValueError("ends_at must be after starts_at")
        for value in (self.starts_at, self.ends_at):
            if value.minute % 30 or value.second or value.microsecond:
                raise ValueError("Reservation times must use 30-minute steps")
        return self


def _status(
    reservation: Reservation,
    now: datetime,
) -> Literal["upcoming", "completed", "cancelled"]:
    if reservation.state == "cancelled":
        return "cancelled"
    return "completed" if reservation.ends_at <= now else "upcoming"


class ReservationRead(BaseModel):
    id: int
    spot_id: int
    spot_name: str
    district: str
    address: str
    position: tuple[float, float]
    starts_at: datetime
    ends_at: datetime
    # Same values as the frontend mock. "In progress" is an upcoming one whose start has passed.
    status: Literal["upcoming", "completed", "cancelled"]
    amount: float
    vehicle_plate: str
    description: str
    photos: list[str]
    entry_code: str | None

    @classmethod
    def from_domain(
        cls,
        reservation: Reservation,
        spot: Spot,
        *,
        now: datetime | None = None,
    ) -> "ReservationRead":
        current_time = (now or datetime.now(UTC)).astimezone(UTC)
        return cls(
            id=reservation.id,
            spot_id=spot.id,
            spot_name=spot.name,
            district=spot.district,
            address=spot.address,
            position=(spot.longitude, spot.latitude),
            starts_at=reservation.starts_at.astimezone(LOCAL_TIMEZONE),
            ends_at=reservation.ends_at.astimezone(LOCAL_TIMEZONE),
            status=_status(reservation, current_time),
            amount=reservation.amount,
            vehicle_plate=reservation.vehicle_plate,
            description=spot.description,
            photos=list(spot.photos),
            entry_code=(
                reservation.entry_code
                if reservation.entry_code_released
                and reservation.state == "confirmed"
                else None
            ),
        )
