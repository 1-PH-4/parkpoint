"""Storage of the customers' vehicles. The rules (one default vehicle, unique
plates) live in app/services/vehicles.py; a repository only stores."""

from collections.abc import Iterable
from dataclasses import replace
from typing import Protocol

from app.domain.vehicle import Vehicle, VehicleFields


class VehicleRepository(Protocol):
    async def lock(self, user_id: int) -> None:
        """Serializes changes to one user's vehicles until the transaction ends."""
        ...

    async def list(self, user_id: int) -> list[Vehicle]:
        """The user's vehicles, ordered by id."""
        ...

    async def add(self, user_id: int, fields: VehicleFields, is_default: bool) -> Vehicle: ...

    async def update(self, user_id: int, vehicle_id: int, fields: VehicleFields) -> Vehicle: ...

    async def set_default(self, user_id: int, vehicle_id: int) -> None:
        """Makes this vehicle the user's only default one."""
        ...

    async def delete(self, user_id: int, vehicle_id: int) -> None: ...


class MemoryVehicleRepository:
    """DATA_SOURCE=mock: kept in memory, lost when the process restarts.

    The vehicles given at the start belong to user_id.
    """

    def __init__(self, vehicles: Iterable[Vehicle] = (), user_id: int = 1) -> None:
        self._vehicles: dict[int, tuple[int, Vehicle]] = {
            vehicle.id: (user_id, vehicle) for vehicle in vehicles
        }
        self._next_id = max(self._vehicles, default=0) + 1

    async def lock(self, user_id: int) -> None:
        return None

    async def list(self, user_id: int) -> list[Vehicle]:
        return [
            vehicle
            for vehicle_id, (owner_id, vehicle) in sorted(self._vehicles.items())
            if owner_id == user_id
        ]

    async def add(self, user_id: int, fields: VehicleFields, is_default: bool) -> Vehicle:
        vehicle = Vehicle(id=self._next_id, fields=fields, is_default=is_default)
        self._vehicles[vehicle.id] = (user_id, vehicle)
        self._next_id += 1
        return vehicle

    async def update(self, user_id: int, vehicle_id: int, fields: VehicleFields) -> Vehicle:
        owner_id, vehicle = self._vehicles[vehicle_id]
        updated = replace(vehicle, fields=fields)
        self._vehicles[vehicle_id] = (owner_id, updated)
        return updated

    async def set_default(self, user_id: int, vehicle_id: int) -> None:
        for stored_id, (owner_id, vehicle) in self._vehicles.items():
            if owner_id == user_id:
                is_default = stored_id == vehicle_id
                self._vehicles[stored_id] = (owner_id, replace(vehicle, is_default=is_default))

    async def delete(self, user_id: int, vehicle_id: int) -> None:
        del self._vehicles[vehicle_id]
