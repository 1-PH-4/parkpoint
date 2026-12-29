from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.api.deps import get_vehicle_repository
from app.repositories.vehicles import VehicleRepository
from app.schemas.vehicle import VehicleRead, VehicleWrite
from app.services.vehicles import (
    VehicleNotFound,
    VehiclePlateTaken,
    create_vehicle,
    delete_vehicle,
    list_vehicles,
    set_default_vehicle,
    update_vehicle,
)

router = APIRouter(prefix="/api/vehicles", tags=["vehicles"])

Repository = Annotated[VehicleRepository, Depends(get_vehicle_repository)]

_NOT_FOUND = HTTPException(status_code=404, detail="Vehicle not found")
_PLATE_TAKEN = HTTPException(status_code=409, detail="A vehicle with this plate already exists")


@router.get("", response_model=list[VehicleRead])
async def vehicles(repository: Repository) -> list[VehicleRead]:
    return [VehicleRead.from_domain(vehicle) for vehicle in await list_vehicles(repository)]


@router.post("", response_model=VehicleRead, status_code=status.HTTP_201_CREATED)
async def add_vehicle(payload: VehicleWrite, repository: Repository) -> VehicleRead:
    try:
        vehicle = await create_vehicle(repository, payload.to_fields())
    except VehiclePlateTaken:
        raise _PLATE_TAKEN from None
    return VehicleRead.from_domain(vehicle)


@router.put("/{vehicle_id}", response_model=VehicleRead)
async def edit_vehicle(
    vehicle_id: int,
    payload: VehicleWrite,
    repository: Repository,
) -> VehicleRead:
    try:
        vehicle = await update_vehicle(repository, vehicle_id, payload.to_fields())
    except VehicleNotFound:
        raise _NOT_FOUND from None
    except VehiclePlateTaken:
        raise _PLATE_TAKEN from None
    return VehicleRead.from_domain(vehicle)


@router.put(
    "/{vehicle_id}/default",
    response_model=list[VehicleRead],
    description="Makes this the default vehicle and returns the whole list (two vehicles change).",
)
async def make_default_vehicle(vehicle_id: int, repository: Repository) -> list[VehicleRead]:
    try:
        vehicles = await set_default_vehicle(repository, vehicle_id)
    except VehicleNotFound:
        raise _NOT_FOUND from None
    return [VehicleRead.from_domain(vehicle) for vehicle in vehicles]


@router.delete(
    "/{vehicle_id}",
    response_model=None,
    status_code=status.HTTP_204_NO_CONTENT,
    description="Existing reservations keep their copy of the vehicle name and plate.",
)
async def remove_vehicle(vehicle_id: int, repository: Repository) -> Response:
    try:
        await delete_vehicle(repository, vehicle_id)
    except VehicleNotFound:
        raise _NOT_FOUND from None
    return Response(status_code=status.HTTP_204_NO_CONTENT)
