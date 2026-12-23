from dataclasses import replace
from datetime import UTC, datetime

from app.repositories.spots import SpotRepository
from app.services.spot_status import lock_owner_spot


class OwnerSpotHasReservations(Exception):
    pass


async def delete_owner_spot(
    repository: SpotRepository,
    spot_id: int,
    *,
    now: datetime | None = None,
) -> None:
    """Soft delete: the listing leaves the owner list, search and booking, but past reservations keep their spot.

    Refused while an upcoming or in-progress confirmed reservation exists.
    """
    current_time = (now or datetime.now(UTC)).astimezone(UTC)
    # Locked first: a booking cannot be added between this check and the delete.
    spot = await lock_owner_spot(repository, spot_id)
    if any(
        booking.status == "confirmed" and booking.ends_at > current_time
        for booking in spot.confirmed_bookings
    ):
        raise OwnerSpotHasReservations(
            "A spot with an upcoming or in-progress reservation cannot be deleted"
        )
    await repository.save(replace(spot, deleted=True))
