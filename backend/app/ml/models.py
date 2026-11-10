from dataclasses import dataclass
from datetime import datetime, timezone


def as_utc(value: datetime) -> datetime:
    if not isinstance(value, datetime):
        raise ValueError("Cas musi byt objekt datetime.")

    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError("Cas musi obsahovat casove pasmo.")

    return value.astimezone(timezone.utc)


@dataclass(frozen=True)
class TimeWindow:
    start: datetime
    end: datetime

    def __post_init__(self):
        object.__setattr__(self, "start", as_utc(self.start))
        object.__setattr__(self, "end", as_utc(self.end))

        if self.start >= self.end:
            raise ValueError("Koniec musi byt po zaciatku.")


@dataclass(frozen=True)
class ParkingPlace:
    parking_id: str
    parking_type: str
    latitude: float
    longitude: float

    owner_windows: tuple[TimeWindow, ...] = ()
    blocking_reservations: tuple[TimeWindow, ...] = ()

    enabled: bool = True
    timezone_name: str = "Europe/Bratislava"

    def __post_init__(self):
        if self.parking_type not in ("private", "public"):
            raise ValueError("Typ musi byt private alebo public.")

        if not isinstance(self.parking_id, str) or not self.parking_id.strip():
            raise ValueError("Chyba parking_id.")

        if type(self.enabled) is not bool:
            raise ValueError("enabled musi byt bool.")

        if not (
            -90 <= self.latitude <= 90
            and -180 <= self.longitude <= 180
        ):
            raise ValueError("Neplatne suradnice.")


@dataclass(frozen=True)
class PublicReport:
    report_id: str
    parking_id: str
    observed_at: datetime
    is_available: bool

    def __post_init__(self):
        for value in (self.report_id, self.parking_id):
            if not isinstance(value, str) or not value.strip():
                raise ValueError(
                    "Chyba identifikator hlasenia alebo miesta."
                )

        object.__setattr__(
            self,
            "observed_at",
            as_utc(self.observed_at),
        )

        if type(self.is_available) is not bool:
            raise ValueError(
                "is_available musi byt true alebo false."
            )