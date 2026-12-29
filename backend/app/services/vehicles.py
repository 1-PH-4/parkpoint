"""The demo customer's vehicles: the rules of frontend/src/api/vehicles.js.

Exactly one default vehicle while the customer has any: the first vehicle added
is the default, and deleting the default makes the remaining vehicle with the
lowest id the default. A plate appears at most once per customer. Every change
locks the customer's vehicles first, so these checks see every committed change.
"""

from app.domain.vehicle import Vehicle, VehicleFields
from app.repositories.spots import DEMO_CUSTOMER_ID
from app.repositories.vehicles import VehicleRepository


class VehicleNotFound(Exception):
    pass


class VehiclePlateTaken(Exception):
    pass


def _ordered(vehicles: list[Vehicle]) -> list[Vehicle]:
    # The default vehicle first (the booking flow preselects it), the rest by id.
    return sorted(vehicles, key=lambda vehicle: (not vehicle.is_default, vehicle.id))


def _find(vehicles: list[Vehicle], vehicle_id: int) -> Vehicle:
    for vehicle in vehicles:
        if vehicle.id == vehicle_id:
            return vehicle
    raise VehicleNotFound


def _check_plate(vehicles: list[Vehicle], plate: str, vehicle_id: int | None) -> None:
    if any(vehicle.fields.plate == plate and vehicle.id != vehicle_id for vehicle in vehicles):
        raise VehiclePlateTaken


async def _locked_vehicles(repository: VehicleRepository) -> list[Vehicle]:
    await repository.lock(DEMO_CUSTOMER_ID)
    return await repository.list(DEMO_CUSTOMER_ID)


async def list_vehicles(repository: VehicleRepository) -> list[Vehicle]:
    return _ordered(await repository.list(DEMO_CUSTOMER_ID))


async def create_vehicle(repository: VehicleRepository, fields: VehicleFields) -> Vehicle:
    vehicles = await _locked_vehicles(repository)
    _check_plate(vehicles, fields.plate, None)
    return await repository.add(DEMO_CUSTOMER_ID, fields, is_default=not vehicles)


async def update_vehicle(
    repository: VehicleRepository,
    vehicle_id: int,
    fields: VehicleFields,
) -> Vehicle:
    vehicles = await _locked_vehicles(repository)
    _find(vehicles, vehicle_id)
    _check_plate(vehicles, fields.plate, vehicle_id)
    return await repository.update(DEMO_CUSTOMER_ID, vehicle_id, fields)


async def set_default_vehicle(repository: VehicleRepository, vehicle_id: int) -> list[Vehicle]:
    vehicles = await _locked_vehicles(repository)
    _find(vehicles, vehicle_id)
    await repository.set_default(DEMO_CUSTOMER_ID, vehicle_id)
    return _ordered(await repository.list(DEMO_CUSTOMER_ID))


async def delete_vehicle(repository: VehicleRepository, vehicle_id: int) -> None:
    """Existing reservations keep their own copy of the vehicle name and plate."""
    vehicles = await _locked_vehicles(repository)
    removed = _find(vehicles, vehicle_id)
    await repository.delete(DEMO_CUSTOMER_ID, vehicle_id)
    remaining = [vehicle for vehicle in vehicles if vehicle.id != vehicle_id]
    if removed.is_default and remaining:
        await repository.set_default(DEMO_CUSTOMER_ID, remaining[0].id)
