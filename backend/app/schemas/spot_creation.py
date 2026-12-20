from datetime import time
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_serializer, model_validator

from app.domain.spot import (
    EntryMethod,
    OwnerEditableSpotStatus,
    ProviderType,
    Spot,
    SpotListingStatus,
    SpotType,
    Weekday,
)


class WeeklyWindowCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    from_time: time = Field(alias="from")
    to_time: time = Field(alias="to")

    @model_validator(mode="after")
    def validate_half_hour_window(self) -> "WeeklyWindowCreate":
        for value in (self.from_time, self.to_time):
            if value.minute % 30 or value.second or value.microsecond:
                raise ValueError("Window times must use 30-minute steps")
        if self.from_time == self.to_time:
            raise ValueError("Window start and end must differ")
        return self

    @field_serializer("from_time", "to_time")
    def serialize_time(self, value: time) -> str:
        return value.strftime("%H:%M")


PhotoReference = Annotated[str, Field(min_length=1, max_length=1_500_000)]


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
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    photos: list[PhotoReference] = Field(min_length=1, max_length=3)
    spot_type: SpotType
    entry_method: EntryMethod
    max_vehicle_height_cm: int | None = Field(default=None, ge=100, le=300)
    capacity: int = Field(ge=1, le=10)
    entry_code: str | None = Field(default=None, min_length=1, max_length=100)
    description: str = Field(min_length=1, max_length=1000)
    price: float = Field(gt=0, le=100)
    weekly_windows: dict[Weekday, WeeklyWindowCreate | None] = Field(
        default_factory=dict,
    )

    @model_validator(mode="after")
    def validate_entry_code(self) -> "SpotCreate":
        if self.entry_method == "code" and not self.entry_code:
            raise ValueError("Entry code is required")
        return self


class OwnerSpotRead(BaseModel):
    id: int
    name: str
    address: str
    city: str = "Košice"
    price: float
    status: SpotListingStatus = "active"
    photos: list[str]

    @classmethod
    def from_domain(cls, spot: Spot) -> "OwnerSpotRead":
        return cls(
            id=spot.id,
            name=spot.name,
            address=spot.address,
            price=spot.price,
            status=spot.status,
            photos=list(spot.photos),
        )
