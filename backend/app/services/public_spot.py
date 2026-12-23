from app.repositories.spots import SpotRepository
from app.schemas.spot import SpotPublic
from app.services.spot_availability import SpotNotFound


async def get_public_spot(repository: SpotRepository, spot_id: int) -> SpotPublic:
    """One listing in the nearby-search shape. Paused, pending and deleted listings are not public."""
    spot = await repository.get_by_id(spot_id)
    if spot is None or not spot.is_active:
        raise SpotNotFound
    return SpotPublic.from_domain(spot)
