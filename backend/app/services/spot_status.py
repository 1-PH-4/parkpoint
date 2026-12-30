from dataclasses import replace

from app.domain.spot import OwnerEditableSpotStatus, Spot
from app.repositories.spots import SpotRepository
from app.services.owner_registration import OwnerRegistrationIncomplete


class OwnerSpotNotFound(Exception):
    pass


class SpotHasNoAvailability(Exception):
    pass


async def lock_owner_spot(repository: SpotRepository, spot_id: int) -> Spot:
    """One of the demo owner's listings, locked for the rest of the transaction."""
    spot = await repository.get_by_id_for_update(spot_id)
    if spot is None or spot.deleted:
        raise OwnerSpotNotFound
    if spot_id not in {owner_spot.id for owner_spot in await repository.get_owner_spots()}:
        raise OwnerSpotNotFound
    return spot


async def update_spot_status(
    repository: SpotRepository,
    spot_id: int,
    status: OwnerEditableSpotStatus,
) -> Spot:
    spot = await lock_owner_spot(repository, spot_id)

    if status == "active" and not await repository.is_owner_registration_complete():
        raise OwnerRegistrationIncomplete
    # A spot without a weekly window cannot be published (specification 32a, open point 9).
    if status == "active" and not spot.availability.windows:
        raise SpotHasNoAvailability

    updated = replace(spot, status=status)
    await repository.save(updated)
    return updated
