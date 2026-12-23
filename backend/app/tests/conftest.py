import asyncio
import os

import pytest

os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+asyncpg://test:test@localhost:5432/test",
)


@pytest.fixture(scope="session")
def sql_database_url():
    """A migrated local test database, or a skip when TEST_DATABASE_URL is not set."""
    from app.tests.sql_helpers import (
        check_test_database_url,
        configured_test_database_url,
        migrate_test_database,
    )

    url = configured_test_database_url()
    if url is None:
        pytest.skip("TEST_DATABASE_URL is not set")
    refusal = check_test_database_url(url)
    if refusal is not None:
        pytest.fail(f"Refusing to use the test database: {refusal}", pytrace=False)
    migrate_test_database(url)
    return url


@pytest.fixture(params=["memory", "sql"], ids=["memory", "sql"])
def spot_repository_factory(request):
    """Returns create(spots) -> a get_spot_repository override over those spots."""
    from app.mock.spots import MOCK_SPOTS
    from app.repositories.spots import MemorySpotRepository

    if request.param == "memory":

        def create(spots=MOCK_SPOTS):
            repository = MemorySpotRepository(tuple(spots))
            return lambda: repository

        return create

    from app.tests.sql_helpers import load_test_data, rolled_back_repository_dependency

    url = request.getfixturevalue("sql_database_url")

    def create(spots=MOCK_SPOTS):
        asyncio.run(load_test_data(url, spots=spots))
        return rolled_back_repository_dependency(url)

    return create


@pytest.fixture
def nearby_client(spot_repository_factory):
    from fastapi.testclient import TestClient

    from app.api.deps import get_spot_repository
    from app.main import app

    app.dependency_overrides[get_spot_repository] = spot_repository_factory()

    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)
