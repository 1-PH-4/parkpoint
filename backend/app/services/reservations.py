from datetime import UTC, datetime, timedelta

from app.domain.pricing import booking_price
from app.domain.reservation import Reservation
from app.domain.spot import Spot
from app.repositories.spots import DEMO_CUSTOMER_ID, SpotRepository
from app.schemas.reservation import ReservationCreate, ReservationRead
from app.services.nearby_spots import is_spot_available


class ReservationNotFound(Exception):
    pass


class ReservationInvalid(Exception):
    pass


class ReservationConflict(Exception):
    pass


class ReservationAttemptConflict(Exception):
    pass


class ReservationCancelTooLate(Exception):
    pass


class ReservationAlreadyCancelled(Exception):
    pass


FREE_CANCELLATION = timedelta(minutes=60)


def _read(
    reservation: Reservation,
    spot: Spot | None,
    now: datetime,
) -> ReservationRead:
    if spot is None:
        raise RuntimeError("Reservation spot is missing")
    return ReservationRead.from_domain(reservation, spot, now=now)


async def create_reservation(
    repository: SpotRepository,
    payload: ReservationCreate,
    *,
    now: datetime | None = None,
) -> ReservationRead:
    current_time = (now or datetime.now(UTC)).astimezone(UTC)
    # Lock the spot before anything else: a second booking of the same spot, or a
    # retry of the same payment, waits here until this one is committed, and then
    # sees it in the capacity check or the attempt_id lookup below.
    spot = await repository.get_by_id_for_update(payload.spot_id)
    existing = await repository.get_reservation_by_attempt_id(payload.attempt_id)
    if existing is not None:
        same_request = (
            existing.spot_id == payload.spot_id
            and existing.starts_at == payload.starts_at
            and existing.ends_at == payload.ends_at
            and existing.vehicle_plate == payload.vehicle_plate
        )
        if not same_request:
            raise ReservationAttemptConflict(
                "attempt_id was already used for a different reservation"
            )
        await repository.release_due_entry_codes(current_time)
        spot = await repository.get_by_id(existing.spot_id)
        refreshed = await repository.get_reservation(
            existing.id,
            DEMO_CUSTOMER_ID,
        )
        if refreshed is None:
            raise RuntimeError("Reservation disappeared during retry")
        return _read(refreshed, spot, current_time)

    if payload.starts_at <= current_time:
        raise ReservationInvalid("Reservation must start in the future")
    if spot is None:
        raise ReservationNotFound
    if not spot.is_active:
        raise ReservationConflict("Spot is not available for reservation")
    if spot.entry_method == "code" and not spot.entry_code:
        raise ReservationConflict("Code-entry spot has no access code configured")
    if not is_spot_available(spot, payload.starts_at, payload.ends_at):
        raise ReservationConflict("Selected reservation time is not available")

    # Whole minutes: reservation times use 30-minute steps.
    minutes = int((payload.ends_at - payload.starts_at).total_seconds()) // 60
    owner_earnings, amount = booking_price(spot.price, minutes)
    paid_late = payload.starts_at - current_time <= FREE_CANCELLATION
    reservation = await repository.add_reservation(
        spot_id=spot.id,
        customer_id=DEMO_CUSTOMER_ID,
        starts_at=payload.starts_at,
        ends_at=payload.ends_at,
        vehicle_plate=payload.vehicle_plate,
        amount=amount,
        attempt_id=payload.attempt_id,
        paid_at=current_time,
        paid_late=paid_late,
        entry_code=spot.entry_code,
        owner_earnings=owner_earnings,
    )
    await repository.release_due_entry_codes(current_time)
    updated = await repository.get_reservation(reservation.id, DEMO_CUSTOMER_ID)
    updated_spot = await repository.get_by_id(spot.id)
    if updated is None:
        raise RuntimeError("Reservation disappeared after creation")
    return _read(updated, updated_spot, current_time)


async def list_reservations(
    repository: SpotRepository,
    *,
    now: datetime | None = None,
) -> list[ReservationRead]:
    current_time = (now or datetime.now(UTC)).astimezone(UTC)
    await repository.release_due_entry_codes(current_time)
    reservations = await repository.get_reservations(DEMO_CUSTOMER_ID)
    results = []
    for reservation in reservations:
        results.append(
            _read(
                reservation,
                await repository.get_by_id(reservation.spot_id),
                current_time,
            )
        )
    return results


async def get_reservation(
    repository: SpotRepository,
    reservation_id: int,
    *,
    now: datetime | None = None,
) -> ReservationRead:
    current_time = (now or datetime.now(UTC)).astimezone(UTC)
    await repository.release_due_entry_codes(current_time)
    reservation = await repository.get_reservation(
        reservation_id,
        DEMO_CUSTOMER_ID,
    )
    if reservation is None:
        raise ReservationNotFound
    return _read(
        reservation,
        await repository.get_by_id(reservation.spot_id),
        current_time,
    )


async def cancel_reservation(
    repository: SpotRepository,
    reservation_id: int,
    *,
    now: datetime | None = None,
) -> ReservationRead:
    """Free cancellation only until 60 minutes before the start; the whole amount is refunded (mock)."""
    current_time = (now or datetime.now(UTC)).astimezone(UTC)
    reservation = await repository.get_reservation(
        reservation_id,
        DEMO_CUSTOMER_ID,
    )
    if reservation is None:
        raise ReservationNotFound
    # Lock the spot, then read the reservation again: of two parallel cancellations
    # only the first one cancels and notifies.
    await repository.get_by_id_for_update(reservation.spot_id)
    reservation = await repository.get_reservation(reservation_id, DEMO_CUSTOMER_ID)
    if reservation.state == "cancelled":
        raise ReservationAlreadyCancelled("Reservation is already cancelled")
    # From the moment 60 minutes before the start it is no longer free (specification, open point 1),
    # the same boundary as paid_late above.
    if current_time >= reservation.starts_at - FREE_CANCELLATION:
        raise ReservationCancelTooLate(
            "Free cancellation ended 60 minutes before the start"
        )
    cancelled = await repository.cancel_reservation(reservation.id)
    await repository.add_notification(
        reservation.customer_id,
        kind="booking_cancelled",
        title="Reservation cancelled",
        body="The whole paid amount will be refunded.",
    )
    return _read(
        cancelled,
        await repository.get_by_id(cancelled.spot_id),
        current_time,
    )
