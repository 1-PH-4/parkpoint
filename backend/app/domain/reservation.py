from dataclasses import dataclass
from datetime import datetime
from typing import Literal

# Stored state only. "upcoming", "in progress" and "completed" are derived from the time
# (see ReservationRead), matching the frontend mock in frontend/src/api/mock/bookings.js.
ReservationState = Literal["confirmed", "cancelled"]


@dataclass(frozen=True)
class Reservation:
    id: int
    spot_id: int
    customer_id: int
    starts_at: datetime
    ends_at: datetime
    vehicle_plate: str
    amount: float
    attempt_id: str
    paid_at: datetime
    paid_late: bool
    entry_code: str | None
    # The owner's share, fixed at booking (price x hours); a later price change does not alter it.
    owner_earnings: float
    entry_code_released: bool = False
    state: ReservationState = "confirmed"
