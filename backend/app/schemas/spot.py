from pydantic import BaseModel, ConfigDict, Field

from app.domain.spot import EntryMethod, ProviderType, Spot, SpotType


class AvailabilityPublic(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    days: list[str]
    from_time: str = Field(alias="from")
    to_time: str = Field(alias="to")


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
                days=list(spot.availability.days),
                from_time=spot.availability.starts_at.strftime("%H:%M"),
                to_time=spot.availability.ends_at.strftime("%H:%M"),
            ),
            photos=list(spot.photos),
        )


class NearbySpotResult(BaseModel):
    spot: SpotPublic
    distance_m: int | None
