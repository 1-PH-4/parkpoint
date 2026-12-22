from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.domain.reservation import Reservation
from app.main import app
from app.mock.spots import MOCK_SPOTS
from app.repositories.spots import MemorySpotRepository


def reservation(
    reservation_id: int,
    spot_id: int,
    start: str,
    end: str,
    *,
    earnings: float = 2.5,
    customer_id: int = 2,
    plate: str = "KE 412 BC",
    state: str = "confirmed",
) -> Reservation:
    starts_at = datetime.fromisoformat(start).astimezone(UTC)
    return Reservation(
        id=reservation_id,
        spot_id=spot_id,
        customer_id=customer_id,
        starts_at=starts_at,
        ends_at=datetime.fromisoformat(end).astimezone(UTC),
        vehicle_plate=plate,
        amount=earnings * 1.12,
        attempt_id=f"test-{reservation_id}",
        paid_at=starts_at,
        paid_late=False,
        entry_code=None,
        owner_earnings=earnings,
        state=state,
    )


def repository_with(*reservations: Reservation) -> MemorySpotRepository:
    return MemorySpotRepository(MOCK_SPOTS, reservations=reservations)


@contextmanager
def client_for(repository: MemorySpotRepository) -> Iterator[TestClient]:
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)
