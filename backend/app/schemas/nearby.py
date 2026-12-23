from datetime import UTC, datetime
from math import isfinite

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.domain.spot import SpotType

MAX_RADIUS_M = 50_000
DEFAULT_LIMIT = 20
MAX_LIMIT = 100


class NearbySpotQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")

    center_latitude: float = Field(ge=-90, le=90)
    center_longitude: float = Field(ge=-180, le=180)
    radius_m: float = Field(gt=0, le=MAX_RADIUS_M)
    start: datetime | None = None
    end: datetime | None = None
    price_from: float | None = Field(default=None, ge=0)
    price_to: float | None = Field(default=None, ge=0)
    spot_type: SpotType | None = None
    vehicle_height_cm: float | None = Field(default=None, gt=0)
    limit: int = Field(default=DEFAULT_LIMIT, ge=1, le=MAX_LIMIT)

    @field_validator(
        "center_latitude",
        "center_longitude",
        "radius_m",
        "price_from",
        "price_to",
        "vehicle_height_cm",
    )
    @classmethod
    def require_finite_numbers(cls, value: float | None) -> float | None:
        if value is not None and not isfinite(value):
            raise ValueError("Value must be finite")
        return value

    @field_validator("start", "end")
    @classmethod
    def require_aware_datetime(cls, value: datetime | None) -> datetime | None:
        if value is None:
            return None
        if value.utcoffset() is None:
            raise ValueError("Datetime must include a timezone offset")
        try:
            return value.astimezone(UTC)
        except OverflowError as error:
            raise ValueError("Datetime is outside the supported UTC range") from error

    @model_validator(mode="after")
    def validate_search(self) -> "NearbySpotQuery":
        if (self.start is None) != (self.end is None):
            raise ValueError("start and end must be provided together")

        if self.start is not None and self.end is not None:
            if self.end <= self.start:
                raise ValueError("end must be after start")
            if self.start < datetime.now(UTC):
                raise ValueError("start must be in the future")
            for value in (self.start, self.end):
                if (
                    value.minute % 30 != 0
                    or value.second != 0
                    or value.microsecond != 0
                ):
                    raise ValueError("start and end must use 30-minute steps")

        if (
            self.price_from is not None
            and self.price_to is not None
            and self.price_from > self.price_to
        ):
            raise ValueError("price_from must not be above price_to")

        return self
