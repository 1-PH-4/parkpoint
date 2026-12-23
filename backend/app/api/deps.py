from datetime import UTC, datetime

from app.core.config import settings
from app.mock.reservations import demo_owner_reservations
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS
from app.repositories.spots import MemorySpotRepository, SpotRepository

# The running app starts with demo reservations at the demo owner's spots, placed around the real start time.
# Tests build their own MemorySpotRepository, which starts without reservations.
_memory_spot_repository = MemorySpotRepository(
    reservations=demo_owner_reservations(MOCK_SPOTS, MOCK_OWNER_SPOT_IDS, datetime.now(UTC)),
)


def get_spot_repository() -> SpotRepository:
    if settings.DATA_SOURCE == "mock":
        return _memory_spot_repository

    raise NotImplementedError("DATA_SOURCE=db is not implemented yet")
