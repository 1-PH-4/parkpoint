from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints, field_validator

from app.domain.vehicle import Vehicle, VehicleFields, normalize_plate
from app.schemas.reservation import LOCAL_TIMEZONE
from app.schemas.spot_creation import PhotoReference

MIN_YEAR = 1950

RequiredText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]


class VehicleWrite(BaseModel):
    """Create and edit (PUT) take the same fields; is_default has its own endpoint."""

    model_config = ConfigDict(extra="forbid")

    brand: RequiredText
    model: RequiredText
    plate: str
    # Optional: "" when the customer gave none, never null.
    color: Annotated[str, StringConstraints(strip_whitespace=True, max_length=30)] = ""
    year: int
    photo: PhotoReference | None = None

    @field_validator("plate")
    @classmethod
    def normalize(cls, plate: str) -> str:
        normalized = normalize_plate(plate)
        if normalized is None:
            raise ValueError("Plate must be a Slovak plate such as KE 123 AB")
        return normalized

    @field_validator("year")
    @classmethod
    def check_year(cls, year: int) -> int:
        current_year = datetime.now(LOCAL_TIMEZONE).year
        if not MIN_YEAR <= year <= current_year:
            raise ValueError(f"Year must be from {MIN_YEAR} to {current_year}")
        return year

    def to_fields(self) -> VehicleFields:
        return VehicleFields(
            brand=self.brand,
            model=self.model,
            plate=self.plate,
            color=self.color,
            year=self.year,
            photo=self.photo,
        )


class VehicleRead(BaseModel):
    id: int
    brand: str
    model: str
    name: str
    plate: str
    color: str
    year: int
    photo: str | None
    is_default: bool

    @classmethod
    def from_domain(cls, vehicle: Vehicle) -> "VehicleRead":
        fields = vehicle.fields
        return cls(
            id=vehicle.id,
            brand=fields.brand,
            model=fields.model,
            name=vehicle.name,
            plate=fields.plate,
            color=fields.color,
            year=fields.year,
            photo=fields.photo,
            is_default=vehicle.is_default,
        )
