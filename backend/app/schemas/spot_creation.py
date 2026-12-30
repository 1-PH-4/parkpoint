from datetime import time
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    Field,
    field_serializer,
    model_validator,
)

from app.domain.spot import (
    EntryMethod,
    OwnerEditableSpotStatus,
    ProviderType,
    Spot,
    SpotListingStatus,
    SpotType,
    Weekday,
)
from app.schemas.availability import validate_window_times


class WeeklyWindowCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    from_time: time = Field(alias="from")
    to_time: time = Field(alias="to")

    @model_validator(mode="after")
    def validate_half_hour_window(self) -> "WeeklyWindowCreate":
        validate_window_times(self.from_time, self.to_time)
        return self

    @field_serializer("from_time", "to_time")
    def serialize_time(self, value: time) -> str:
        return value.strftime("%H:%M")


PhotoReference = Annotated[str, Field(min_length=1, max_length=1_500_000)]


def _whole_cents(price: float) -> float:
    # The database stores Numeric(8, 2): more decimals would be rounded silently,
    # and 0.004 would become 0.00, which the price CHECK refuses.
    if Decimal(str(price)).as_tuple().exponent < -2:
        raise ValueError("Price must have at most 2 decimal places")
    return price


# Euros per hour, in whole cents, as stored in spots.price_per_hour.
Price = Annotated[float, Field(gt=0, le=100), AfterValidator(_whole_cents)]


class SpotStatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: OwnerEditableSpotStatus


class OwnerRegistrationCompletion(BaseModel):
    model_config = ConfigDict(extra="forbid")

    provider_type: ProviderType
    provider_details_complete: bool
    phone_complete: bool
    mock_payout_setup_complete: bool
    provider_declaration_accepted: bool

    @property
    def steps_complete(self) -> bool:
        return (
            self.provider_details_complete
            and self.phone_complete
            and self.mock_payout_setup_complete
            and self.provider_declaration_accepted
        )


class OwnerRegistrationRead(BaseModel):
    status: Literal["complete"]


class SpotCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=100)
    address: str = Field(min_length=1, max_length=200)
    district: str = Field(min_length=1, max_length=100)
    # From the address lookup; missing, null or "" means unknown (null in responses).
    city: str | None = Field(default=None, max_length=100)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    photos: list[PhotoReference] = Field(min_length=1, max_length=3)
    spot_type: SpotType
    entry_method: EntryMethod
    max_vehicle_height_cm: int | None = Field(default=None, ge=100, le=300)
    capacity: int = Field(ge=1, le=10)
    entry_code: str | None = Field(default=None, min_length=1, max_length=100)
    # Optional: "" when the owner wrote none, never null.
    description: str = Field(default="", min_length=0, max_length=200)
    price: Price
    weekly_windows: dict[Weekday, WeeklyWindowCreate | None] = Field(
        default_factory=dict,
    )

    @model_validator(mode="after")
    def validate_entry_code(self) -> "SpotCreate":
        if self.entry_method == "code" and not self.entry_code:
            raise ValueError("Entry code is required")
        if self.entry_method != "code" and self.entry_code is not None:
            raise ValueError("Entry code is only allowed for code access")
        # A new spot has no default schedule and is published at once (specification 32a, open point 9).
        if not any(self.weekly_windows.values()):
            raise ValueError("At least one weekly window is required")
        if self.city == "":
            self.city = None
        return self


class OwnerSpotRead(BaseModel):
    id: int
    name: str
    address: str
    district: str
    city: str | None
    price: float
    status: SpotListingStatus = "active"
    spot_type: SpotType
    entry_method: EntryMethod
    max_vehicle_height_cm: int | None
    capacity: int
    entry_code: str
    description: str
    photos: list[str]

    @classmethod
    def from_domain(cls, spot: Spot) -> "OwnerSpotRead":
        return cls(
            id=spot.id,
            name=spot.name,
            # The owner screens show the street and the city separately (frontend mock ownerSpots.js).
            address=spot.street_address,
            district=spot.district,
            city=spot.city,
            price=spot.price,
            status=spot.status,
            spot_type=spot.spot_type,
            entry_method=spot.entry_method,
            max_vehicle_height_cm=spot.max_vehicle_height_cm,
            capacity=spot.capacity,
            entry_code=spot.entry_code or "",
            description=spot.description,
            photos=list(spot.photos),
        )


class OwnerSpotUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    photos: list[PhotoReference] | None = Field(default=None, min_length=1, max_length=3)
    entry_code: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, min_length=0, max_length=200)
    price: Price | None = None

    @model_validator(mode="after")
    def require_non_null_update_fields(self) -> "OwnerSpotUpdate":
        if not self.model_fields_set:
            raise ValueError("At least one editable field must be provided")
        if any(getattr(self, field) is None for field in self.model_fields_set):
            raise ValueError("Update fields cannot be null")
        return self
