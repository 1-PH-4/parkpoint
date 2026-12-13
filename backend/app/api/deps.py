from app.core.config import settings
from app.repositories.spots import MemorySpotRepository, SpotRepository


def get_spot_repository() -> SpotRepository:
    if settings.DATA_SOURCE == "mock":
        return MemorySpotRepository()

    raise NotImplementedError("DATA_SOURCE=db is not implemented yet")
