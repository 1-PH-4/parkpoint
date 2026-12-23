from dataclasses import replace
from datetime import UTC, datetime

from app.repositories.spots import SpotRepository
from app.services.spot_status import OwnerSpotNotFound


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
    spot = next(
        (item for item in await repository.get_owner_spots() if item.id == spot_id),
        None,
    )
    if spot is None:
        raise OwnerSpotNotFound
    if any(
        booking.status == "confirmed" and booking.ends_at > current_time
        for booking in spot.confirmed_bookings
    ):
        raise OwnerSpotHasReservations(
            "A spot with an upcoming or in-progress reservation cannot be deleted"
        )
    await repository.save(replace(spot, deleted=True))
