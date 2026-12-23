from dataclasses import replace
from datetime import UTC, datetime

from app.domain.spot import Spot
from app.repositories.spots import SpotRepository
from app.schemas.spot_creation import OwnerSpotUpdate
from app.services.spot_status import lock_owner_spot


class OwnerSpotUpdateInvalid(Exception):
    pass


async def update_owner_spot(
    repository: SpotRepository,
    spot_id: int,
    payload: OwnerSpotUpdate,
) -> Spot:
    now = datetime.now(UTC)
    # The spot first, then its bookings (the code release), like every other
    # action that locks a spot; the other order could deadlock with a cancellation.
    await lock_owner_spot(repository, spot_id)
    await repository.release_due_entry_codes(now)
    spot = await repository.get_by_id_for_update(spot_id)

    fields = payload.model_fields_set
    entry_code = payload.entry_code if "entry_code" in fields else spot.entry_code
    if "entry_code" in fields and spot.entry_method != "code":
        raise OwnerSpotUpdateInvalid("Entry codes can only be set for code access")
    if spot.entry_method == "code" and not entry_code:
        raise OwnerSpotUpdateInvalid("Entry code is required for code access")

    code_changed = "entry_code" in fields and entry_code != spot.entry_code

    # Only reservations that have not ended get the new code; finished ones keep the code they used.
    def is_current(booking) -> bool:
        return booking.status == "confirmed" and booking.ends_at > now

    released_bookings = tuple(
        booking
        for booking in spot.confirmed_bookings
        if is_current(booking) and booking.entry_code_released
    )
    if code_changed and any(booking.customer_id is None for booking in released_bookings):
        raise OwnerSpotUpdateInvalid(
            "Cannot notify a customer without a booking customer ID"
        )
    bookings = (
        tuple(
            replace(booking, entry_code=entry_code)
            if is_current(booking)
            else booking
            for booking in spot.confirmed_bookings
        )
        if code_changed
        else spot.confirmed_bookings
    )
    updated = replace(
        spot,
        photos=tuple(payload.photos) if "photos" in fields else spot.photos,
        entry_code=entry_code,
        description=payload.description if "description" in fields else spot.description,
        price=payload.price if "price" in fields else spot.price,
        confirmed_bookings=bookings,
    )
    await repository.save_owner_spot(updated)
    if code_changed:
        for booking in released_bookings:
            await repository.add_notification(
                booking.customer_id,
                kind="code_changed",
                title="Access code changed",
                body="The owner changed the access code. See booking details.",
            )
    return updated
