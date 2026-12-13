
import os

import pytest

os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+asyncpg://test:test@localhost:5432/test",
)


@pytest.fixture(params=["memory"], ids=["memory"])
def spot_repository_factory(request):
    from app.mock.spots import MOCK_SPOTS
    from app.repositories.spots import MemorySpotRepository

    def create(spots=MOCK_SPOTS):
        if request.param == "memory":
            return MemorySpotRepository(tuple(spots))
        raise ValueError(f"Unknown spot repository implementation: {request.param}")

    return create


@pytest.fixture
def nearby_client(spot_repository_factory):
    from fastapi.testclient import TestClient

    from app.api.deps import get_spot_repository
    from app.main import app

    repository = spot_repository_factory()
    app.dependency_overrides[get_spot_repository] = lambda: repository

    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)
