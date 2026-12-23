from dataclasses import replace

from app.domain.spot import OwnerEditableSpotStatus, Spot
from app.repositories.spots import SpotRepository
from app.services.owner_registration import OwnerRegistrationIncomplete


class OwnerSpotNotFound(Exception):
    pass


async def update_spot_status(
    repository: SpotRepository,
    spot_id: int,
    status: OwnerEditableSpotStatus,
) -> Spot:
    spot = next(
        (item for item in await repository.get_owner_spots() if item.id == spot_id),
        None,
    )
    if spot is None:
        raise OwnerSpotNotFound

    if status == "active" and not await repository.is_owner_registration_complete():
        raise OwnerRegistrationIncomplete

    updated = replace(spot, status=status)
    await repository.save(updated)
    return updated
