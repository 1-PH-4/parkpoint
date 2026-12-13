from pydantic import BaseModel, ConfigDict, Field

from app.domain.spot import EntryMethod, ProviderType, Spot, SpotType


class AvailabilityWindowPublic(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    day: str
    from_time: str = Field(alias="from")
    to_time: str = Field(alias="to")


class AvailabilityPublic(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    days: list[str]
    from_time: str = Field(alias="from")
    to_time: str = Field(alias="to")
    windows: list[AvailabilityWindowPublic]


class SpotPublic(BaseModel):
    id: int
    name: str
    position: tuple[float, float]
    price: float
    district: str
    spot_type: SpotType
    entry_method: EntryMethod
    max_vehicle_height_cm: int | None
    capacity: int
    provider_type: ProviderType
    availability: AvailabilityPublic
    photos: list[str]

    @classmethod
    def from_domain(cls, spot: Spot) -> "SpotPublic":
        return cls(
            id=spot.id,
            name=spot.name,
            position=(spot.approximate_longitude, spot.approximate_latitude),
            price=spot.price,
            district=spot.district,
            spot_type=spot.spot_type,
            entry_method=spot.entry_method,
            max_vehicle_height_cm=spot.max_vehicle_height_cm,
            capacity=spot.capacity,
            provider_type=spot.provider_type,
            availability=AvailabilityPublic(
                days=[window.day for window in spot.availability.windows],
                from_time=spot.availability.windows[0].starts_at.strftime("%H:%M"),
                to_time=spot.availability.windows[0].ends_at.strftime("%H:%M"),
                windows=[
                    AvailabilityWindowPublic(
                        day=window.day,
                        from_time=window.starts_at.strftime("%H:%M"),
                        to_time=window.ends_at.strftime("%H:%M"),
                    )
                    for window in spot.availability.windows
                ],
            ),
            photos=list(spot.photos),
        )
