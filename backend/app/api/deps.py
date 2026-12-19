from app.core.config import settings
from app.repositories.spots import MemorySpotRepository, SpotRepository

_memory_spot_repository = MemorySpotRepository()


def get_spot_repository() -> SpotRepository:
    if settings.DATA_SOURCE == "mock":
        return _memory_spot_repository

    raise NotImplementedError("DATA_SOURCE=db is not implemented yet")
