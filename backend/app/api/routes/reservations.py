from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_spot_repository
from app.repositories.spots import SpotRepository
from app.schemas.reservation import ReservationCreate, ReservationRead
from app.services.reservations import (
    ReservationAlreadyCancelled,
    ReservationAttemptConflict,
    ReservationCancelTooLate,
    ReservationConflict,
    ReservationInvalid,
    ReservationNotFound,
    cancel_reservation,
    create_reservation,
    get_reservation,
    list_reservations,
)

router = APIRouter(prefix="/api/reservations", tags=["reservations"])


@router.post(
    "",
    response_model=ReservationRead,
    status_code=status.HTTP_201_CREATED,
    description="Creates a confirmed reservation with an immediately successful mock payment; no real charge is made.",
)
async def add_reservation(
    payload: ReservationCreate,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> ReservationRead:
    try:
        return await create_reservation(repository, payload)
    except ReservationNotFound:
        raise HTTPException(status_code=404, detail="Spot not found") from None
    except ReservationInvalid as error:
        raise HTTPException(status_code=422, detail=str(error)) from None
    except (ReservationConflict, ReservationAttemptConflict) as error:
        raise HTTPException(status_code=409, detail=str(error)) from None


@router.get("", response_model=list[ReservationRead])
async def customer_reservations(
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> list[ReservationRead]:
    return await list_reservations(repository)


@router.get("/{reservation_id}", response_model=ReservationRead)
async def customer_reservation(
    reservation_id: int,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> ReservationRead:
    try:
        return await get_reservation(repository, reservation_id)
    except ReservationNotFound:
        raise HTTPException(
            status_code=404,
            detail="Reservation not found",
        ) from None


@router.post(
    "/{reservation_id}/cancel",
    response_model=ReservationRead,
    description="Cancels a reservation free of charge until 60 minutes before its start (409 after that or when already cancelled); the mock refund is the whole amount.",
)
async def cancel_customer_reservation(
    reservation_id: int,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> ReservationRead:
    try:
        return await cancel_reservation(repository, reservation_id)
    except ReservationNotFound:
        raise HTTPException(
            status_code=404,
            detail="Reservation not found",
        ) from None
    except (ReservationCancelTooLate, ReservationAlreadyCancelled) as error:
        raise HTTPException(status_code=409, detail=str(error)) from None
