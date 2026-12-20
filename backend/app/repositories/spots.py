from dataclasses import replace
from typing import Protocol

from app.domain.geo import haversine_m
from app.domain.spot import ProviderType, Spot, SpotType
from app.mock.spots import MOCK_SPOTS


class SpotRepository(Protocol):
    async def get_next_id(self) -> int: ...

    async def get_by_id(self, spot_id: int) -> Spot | None: ...

    async def save(self, spot: Spot) -> None: ...

    async def save_owner_spot(self, spot: Spot) -> None: ...

    async def get_owner_spots(self) -> list[Spot]: ...

    async def is_owner_registration_complete(self) -> bool: ...

    async def get_owner_provider_type(self) -> ProviderType | None: ...

    async def complete_owner_registration(self, provider_type: ProviderType) -> None: ...

    async def find_candidates(
        self,
        *,
        center_latitude: float,
        center_longitude: float,
        radius_m: float,
        price_from: float | None,
        price_to: float | None,
        spot_type: SpotType | None,
        vehicle_height_cm: float | None,
    ) -> list[Spot]:
        """Return active spots within an inclusive radius and inclusive price bounds.

        Radius is measured in meters from each stored approximate position using
        geography distance semantics (PostGIS: ST_DWithin on a geography column
        with a spatial index). Type and vehicle-height filters are inclusive; a
        spot without a height limit fits any vehicle. Price bounds are inclusive.
        Results need not be ordered; the service sorts by approximate distance
        from the search center and then spot ID.
        """
        ...


class MemorySpotRepository:
    def __init__(self, spots: tuple[Spot, ...] = MOCK_SPOTS) -> None:
        self._spots = {spot.id: spot for spot in spots}
        self._owner_spot_ids: set[int] = set()
        self._owner_provider_type: ProviderType | None = None

    async def get_next_id(self) -> int:
        return max(self._spots, default=0) + 1

    async def get_by_id(self, spot_id: int) -> Spot | None:
        return self._spots.get(spot_id)

    async def save(self, spot: Spot) -> None:
        self._spots[spot.id] = spot

    async def save_owner_spot(self, spot: Spot) -> None:
        self._spots[spot.id] = spot
        self._owner_spot_ids.add(spot.id)

    async def get_owner_spots(self) -> list[Spot]:
        return [
            self._spots[spot_id]
            for spot_id in sorted(self._owner_spot_ids)
        ]

    async def is_owner_registration_complete(self) -> bool:
        return self._owner_provider_type is not None

    async def get_owner_provider_type(self) -> ProviderType | None:
        return self._owner_provider_type

    async def complete_owner_registration(self, provider_type: ProviderType) -> None:
        self._owner_provider_type = provider_type
        for spot_id in self._owner_spot_ids:
            self._spots[spot_id] = replace(
                self._spots[spot_id],
                provider_type=provider_type,
            )

    async def find_candidates(
        self,
        *,
        center_latitude: float,
        center_longitude: float,
        radius_m: float,
        price_from: float | None,
        price_to: float | None,
        spot_type: SpotType | None,
        vehicle_height_cm: float | None,
    ) -> list[Spot]:
        candidates = []
        for spot in self._spots.values():
            if not spot.is_active:
                continue
            if price_from is not None and spot.price < price_from:
                continue
            if price_to is not None and spot.price > price_to:
                continue
            if spot_type is not None and spot.spot_type != spot_type:
                continue
            if (
                vehicle_height_cm is not None
                and spot.max_vehicle_height_cm is not None
                and vehicle_height_cm > spot.max_vehicle_height_cm
            ):
                continue
            distance = haversine_m(
                center_latitude,
                center_longitude,
                spot.approximate_latitude,
                spot.approximate_longitude,
            )
            if distance <= radius_m:
                candidates.append(spot)
        return candidates
