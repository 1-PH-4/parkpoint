from collections.abc import AsyncIterator
from datetime import UTC, datetime

from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.mock.reservations import demo_owner_reservations
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS
from app.mock.vehicles import MOCK_VEHICLES
from app.repositories.spots import MemorySpotRepository, SpotRepository
from app.repositories.sql_spots import SqlSpotRepository
from app.repositories.sql_vehicles import SqlVehicleRepository
from app.repositories.vehicles import MemoryVehicleRepository, VehicleRepository

# The running app starts with demo reservations at the demo owner's spots, placed around the real start time.
# Tests build their own MemorySpotRepository, which starts without reservations.
memory_spot_repository = MemorySpotRepository(
    reservations=demo_owner_reservations(MOCK_SPOTS, MOCK_OWNER_SPOT_IDS, datetime.now(UTC)),
)
# The demo customer's vehicles from the frontend mock; also lost when the process restarts.
memory_vehicle_repository = MemoryVehicleRepository(MOCK_VEHICLES)


async def get_spot_repository() -> AsyncIterator[SpotRepository]:
    """One repository per request.

    With DATA_SOURCE=db, every request gets its own session and transaction: it is
    committed when the route succeeds and rolled back when it raises. FastAPI
    0.115 (requirements.txt) ends a yield dependency before it sends the
    response, so a failed commit is never reported as a success. Newer FastAPI
    versions end it after the response by default: when upgrading, add
    scope="function" to every Depends(get_spot_repository).
    """
    if settings.DATA_SOURCE == "mock":
        yield memory_spot_repository
        return

    async with AsyncSessionLocal() as session, session.begin():
        yield SqlSpotRepository(session)


async def get_vehicle_repository() -> AsyncIterator[VehicleRepository]:
    """One repository per request, with the same transaction rules as get_spot_repository."""
    if settings.DATA_SOURCE == "mock":
        yield memory_vehicle_repository
        return

    async with AsyncSessionLocal() as session, session.begin():
        yield SqlVehicleRepository(session)
