from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.api.deps import get_spot_repository
from app.repositories.spots import SpotRepository
from app.schemas.availability import (
    AvailabilityCalendarRead,
    OneOffWindowWrite,
    WeeklyScheduleWrite,
)
from app.schemas.nearby import NearbySpotQuery
from app.schemas.owner import SpotReservationRead
from app.schemas.spot import SpotPublic
from app.schemas.spot_creation import (
    OwnerRegistrationCompletion,
    OwnerRegistrationRead,
    OwnerSpotRead,
    OwnerSpotUpdate,
    SpotCreate,
    SpotStatusUpdate,
)
from app.services.nearby_spots import search_nearby_spots
from app.services.one_off_windows import (
    add_one_off_window,
    remove_one_off_window,
)
from app.services.owner_registration import (
    OwnerProviderTypeMismatch,
    OwnerRegistrationIncomplete,
    complete_owner_registration,
)
from app.services.owner_reservations import list_spot_reservations
from app.services.owner_spot_delete import OwnerSpotHasReservations, delete_owner_spot
from app.services.owner_spot_update import (
    OwnerSpotUpdateInvalid,
    update_owner_spot,
)
from app.services.public_spot import get_public_spot
from app.services.spot_availability import (
    AvailabilityConflict,
    SpotNotFound,
    block_weekly_window,
    get_availability_calendar,
    unblock_weekly_window,
)
from app.services.spot_creation import create_spot
from app.services.spot_status import (
    OwnerSpotNotFound,
    update_spot_status,
)
from app.services.weekly_schedule import replace_weekly_schedule

router = APIRouter(prefix="/api/spots", tags=["spots"])


@router.post("", response_model=OwnerSpotRead, status_code=status.HTTP_201_CREATED)
async def add_spot(
    payload: SpotCreate,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> OwnerSpotRead:
    spot = await create_spot(repository, payload)
    return OwnerSpotRead.from_domain(spot)


@router.get("/owner", response_model=list[OwnerSpotRead])
async def owner_spots(
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> list[OwnerSpotRead]:
    spots = await repository.get_owner_spots()
    return [OwnerSpotRead.from_domain(spot) for spot in spots]


@router.patch("/{spot_id}", response_model=OwnerSpotRead)
async def edit_owner_spot(
    spot_id: int,
    payload: OwnerSpotUpdate,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> OwnerSpotRead:
    try:
        spot = await update_owner_spot(repository, spot_id, payload)
    except OwnerSpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except OwnerSpotUpdateInvalid as error:
        raise HTTPException(status_code=422, detail=str(error)) from None
    return OwnerSpotRead.from_domain(spot)


@router.delete(
    "/{spot_id}",
    response_model=None,
    status_code=status.HTTP_204_NO_CONTENT,
    description="Removes one of the demo owner's listings (409 while it has an upcoming or in-progress reservation). Past reservations keep showing the spot.",
)
async def remove_owner_spot(
    spot_id: int,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> Response:
    try:
        await delete_owner_spot(repository, spot_id)
    except OwnerSpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except OwnerSpotHasReservations as error:
        raise HTTPException(status_code=409, detail=str(error)) from None
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/owner/registration/complete",
    response_model=OwnerRegistrationRead,
    description="Completes the fixed demo owner's registration after all mock steps are marked complete; no real identity or payout checks are performed.",
)
async def finish_owner_registration(
    completion: OwnerRegistrationCompletion,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> OwnerRegistrationRead:
    try:
        await complete_owner_registration(repository, completion)
    except OwnerRegistrationIncomplete:
        raise HTTPException(
            status_code=409,
            detail="All owner registration steps must be completed before publishing spots",
        ) from None
    except OwnerProviderTypeMismatch:
        raise HTTPException(
            status_code=409,
            detail="Owner provider type cannot be changed after registration is complete",
        ) from None
    return OwnerRegistrationRead(status="complete")


@router.put("/{spot_id}/status", response_model=OwnerSpotRead)
async def set_spot_status(
    spot_id: int,
    payload: SpotStatusUpdate,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> OwnerSpotRead:
    try:
        spot = await update_spot_status(repository, spot_id, payload.status)
    except OwnerSpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except OwnerRegistrationIncomplete:
        raise HTTPException(
            status_code=409,
            detail="Owner registration must be completed before publishing spots",
        ) from None
    return OwnerSpotRead.from_domain(spot)


@router.get("/nearby", response_model=list[SpotPublic])
async def nearby_spots(
    query: Annotated[NearbySpotQuery, Query()],
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> list[SpotPublic]:
    return await search_nearby_spots(repository, query)


@router.get("/{spot_id}/availability", response_model=AvailabilityCalendarRead)
async def spot_availability(
    spot_id: int,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> AvailabilityCalendarRead:
    try:
        return await get_availability_calendar(repository, spot_id)
    except SpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None


@router.put("/{spot_id}/availability/weekly", response_model=AvailabilityCalendarRead)
async def update_weekly_availability(
    spot_id: int,
    payload: WeeklyScheduleWrite,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> AvailabilityCalendarRead:
    try:
        return await replace_weekly_schedule(repository, spot_id, payload)
    except SpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except AvailabilityConflict as error:
        raise HTTPException(status_code=409, detail=str(error)) from None


@router.post(
    "/{spot_id}/availability/one-off-windows",
    response_model=AvailabilityCalendarRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_one_off_window(
    spot_id: int,
    payload: OneOffWindowWrite,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> AvailabilityCalendarRead:
    try:
        return await add_one_off_window(repository, spot_id, payload)
    except SpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except AvailabilityConflict as error:
        raise HTTPException(status_code=409, detail=str(error)) from None


@router.delete(
    "/{spot_id}/availability/one-off-windows/{window_date}",
    response_model=None,
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_one_off_window(
    spot_id: int,
    window_date: date,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> Response:
    try:
        await remove_one_off_window(repository, spot_id, window_date)
    except SpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except AvailabilityConflict as error:
        raise HTTPException(status_code=409, detail=str(error)) from None
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.put(
    "/{spot_id}/availability/blocks/{window_date}",
    response_model=AvailabilityCalendarRead,
)
async def block_availability_window(
    spot_id: int,
    window_date: date,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> AvailabilityCalendarRead:
    try:
        return await block_weekly_window(repository, spot_id, window_date)
    except SpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except AvailabilityConflict as error:
        raise HTTPException(status_code=409, detail=str(error)) from None


@router.delete(
    "/{spot_id}/availability/blocks/{window_date}",
    response_model=AvailabilityCalendarRead,
)
async def unblock_availability_window(
    spot_id: int,
    window_date: date,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> AvailabilityCalendarRead:
    try:
        return await unblock_weekly_window(repository, spot_id, window_date)
    except SpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except AvailabilityConflict as error:
        raise HTTPException(status_code=409, detail=str(error)) from None


@router.get("/{spot_id}/reservations", response_model=list[SpotReservationRead])
async def spot_reservations(
    spot_id: int,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> list[SpotReservationRead]:
    try:
        return await list_spot_reservations(repository, spot_id)
    except OwnerSpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None


# Keep this route last: "/{spot_id}" would otherwise also catch "/owner" and "/nearby".
@router.get("/{spot_id}", response_model=SpotPublic)
async def public_spot(
    spot_id: int,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> SpotPublic:
    try:
        return await get_public_spot(repository, spot_id)
    except SpotNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
