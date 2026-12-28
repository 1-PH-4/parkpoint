import re
from dataclasses import dataclass

_PLATE = re.compile(r"[A-Z]{2}\d{3}[A-Z]{2}")


def normalize_plate(text: str) -> str | None:
    """"ke123ab" and "KE 123 AB" are the same plate; the stored form is "KE 123 AB".

    Only Slovak plates are accepted (the same rule as normalizePlate in
    frontend/src/api/vehicles.js). Returns None when the text is not a whole plate.
    """
    compact = re.sub(r"\s", "", text).upper()
    if not _PLATE.fullmatch(compact):
        return None
    return f"{compact[:2]} {compact[2:5]} {compact[5:]}"


@dataclass(frozen=True)
class VehicleFields:
    """What the customer enters for a vehicle."""

    brand: str
    model: str
    plate: str
    color: str  # "" when the customer gave none
    year: int
    photo: str | None


@dataclass(frozen=True)
class Vehicle:
    id: int
    fields: VehicleFields
    is_default: bool

    @property
    def name(self) -> str:
        return f"{self.fields.brand} {self.fields.model}"
