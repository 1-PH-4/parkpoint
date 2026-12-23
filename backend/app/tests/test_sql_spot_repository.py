"""SqlSpotRepository against a real PostgreSQL + PostGIS test database.

Skipped unless TEST_DATABASE_URL is set (see app/tests/sql_helpers.py). Most
tests load the same data into the database and into MemorySpotRepository and
expect the same answers.
"""

import asyncio
import datetime as dt
from dataclasses import replace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text, update
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.db.seed import MAX_CAPACITY
from app.mock.reservations import demo_owner_reservations
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS
from app.models import Booking, Notification, User
from app.models import Spot as SpotRow
from app.repositories.spots import DEMO_CUSTOMER_ID, MemorySpotRepository
from app.repositories.sql_spots import DEMO_OWNER_ID, SqlSpotRepository
from app.tests.sql_helpers import (
    check_test_database_url,
    create_test_engine,
    load_test_data,
)

NOW = dt.datetime(2026, 12, 16, 9, 0, tzinfo=dt.UTC)
SPOTS = {spot.id: spot for spot in MOCK_SPOTS}
CODE_SPOT_ID = 3  # entry by code "4829", not one of the demo owner's spots
BARRIER_SPOT_ID = next(spot.id for spot in MOCK_SPOTS if spot.entry_method == "barrier")

pytestmark = pytest.mark.anyio


@pytest.fixture
async def database(sql_database_url):
    """Fresh test data for every test; yields a factory of new sessions."""
    await load_test_data(sql_database_url, reservations=_owner_reservations())
    engine = create_test_engine(sql_database_url)
    try:
        yield async_sessionmaker(engine, expire_on_commit=False)
    finally:
        await engine.dispose()


@pytest.fixture
async def repository(database):
    async with database() as session, session.begin():
        yield SqlSpotRepository(session)


def _owner_reservations():
    return demo_owner_reservations(MOCK_SPOTS, MOCK_OWNER_SPOT_IDS, NOW)


def _memory_repository() -> MemorySpotRepository:
    return MemorySpotRepository(reservations=_owner_reservations())


def _expected_spot(spot):
    """A mock spot as the database stores it (the seed rules for capacity and photos)."""
    return replace(
        spot,
        capacity=min(spot.capacity, MAX_CAPACITY),
        photos=spot.photos[:3],
        confirmed_bookings=(),
    )


def _reservation(spot_id, starts_at, *, paid_late=False, reservation_id=900, hours=1):
    from app.domain.reservation import Reservation

    return Reservation(
        id=reservation_id,
        spot_id=spot_id,
        customer_id=DEMO_CUSTOMER_ID,
        starts_at=starts_at,
        ends_at=starts_at + dt.timedelta(hours=hours),
        vehicle_plate="KE 456 CD",
        amount=3.36,
        attempt_id=f"attempt-{reservation_id}",
        paid_at=NOW - dt.timedelta(days=1),
        paid_late=paid_late,
        entry_code=None,
        owner_earnings=3.0,
    )


async def _set(database, statement) -> None:
    async with database() as session, session.begin():
        await session.execute(statement)


# Refusing unsafe databases (no database needed)


@pytest.mark.parametrize(
    ("url", "allowed"),
    [
        ("postgresql+asyncpg://app:pw@localhost:5432/parkpoint_test", True),
        ("postgresql+asyncpg://app:pw@127.0.0.1/parkpoint_test", True),
        ("postgresql+asyncpg://app:pw@localhost:5432/parkpoint", False),
        ("postgresql+asyncpg://app:pw@db.example.supabase.co:5432/postgres_test", False),
        ("postgresql+asyncpg://app:pw@aws-0-eu.pooler.supabase.com/parkpoint_test", False),
    ],
)
def test_only_local_databases_named_test_are_used(url, allowed):
    assert (check_test_database_url(url) is None) is allowed


# Spots


async def test_every_spot_reads_back_like_the_mock_data(repository):
    for spot in MOCK_SPOTS:
        stored = await repository.get_by_id(spot.id)

        assert stored is not None, spot.id
        assert replace(stored, confirmed_bookings=()) == _expected_spot(spot), spot.id
        assert stored.latitude == pytest.approx(spot.latitude, abs=1e-9)
        assert stored.longitude == pytest.approx(spot.longitude, abs=1e-9)


async def test_unknown_spot_is_none(repository):
    assert await repository.get_by_id(9999) is None


async def test_spot_bookings_are_the_confirmed_ones(repository):
    memory = {spot.id: spot for spot in await _memory_repository().get_owner_spots()}

    for spot_id in MOCK_OWNER_SPOT_IDS:
        stored = await repository.get_by_id(spot_id)
        expected = [
            booking
            for booking in memory[spot_id].confirmed_bookings
            if booking.status == "confirmed"
        ]
        assert sorted((b.starts_at, b.ends_at) for b in stored.confirmed_bookings) == sorted(
            (b.starts_at, b.ends_at) for b in expected
        )
        # The mock's own bookings have no reservation; in the database every booking has an id.
        assert {b.reservation_id for b in expected} - {None} <= {
            b.reservation_id for b in stored.confirmed_bookings
        }
        assert all(b.reservation_id is not None for b in stored.confirmed_bookings)


async def test_owner_spots_are_the_demo_owners(repository):
    spots = await repository.get_owner_spots()

    assert [spot.id for spot in spots] == sorted(MOCK_OWNER_SPOT_IDS)


async def test_provider_type_comes_from_the_owner(database, repository):
    assert (await repository.get_by_id(CODE_SPOT_ID)).provider_type == SPOTS[CODE_SPOT_ID].provider_type

    await _set(
        database,
        update(SpotRow).where(SpotRow.id == CODE_SPOT_ID).values(owner_id=7),
    )
    async with database() as session:
        assert (await SqlSpotRepository(session).get_by_id(CODE_SPOT_ID)).provider_type is None


async def test_deleted_spot_leaves_search_and_owner_list_but_keeps_its_reservations(
    database, repository
):
    owner_spot_id = MOCK_OWNER_SPOT_IDS[0]
    before = await repository.get_owner_reservations()
    await _set(
        database,
        update(SpotRow).where(SpotRow.id == owner_spot_id).values(deleted_at=NOW),
    )

    async with database() as session:
        after = SqlSpotRepository(session)
        spot = await after.get_by_id(owner_spot_id)
        assert spot.deleted is True
        assert spot.is_active is False
        assert owner_spot_id not in [s.id for s in await after.get_owner_spots()]
        found = await after.find_candidates(
            center_latitude=spot.latitude,
            center_longitude=spot.longitude,
            radius_m=10,
            price_from=None,
            price_to=None,
            spot_type=None,
            vehicle_height_cm=None,
        )
        assert owner_spot_id not in [s.id for s in found]
        assert await after.get_owner_reservations() == before


async def test_search_uses_the_partial_location_index(database):
    async with database() as session, session.begin():
        # With only 21 rows PostgreSQL would scan the table; this asks whether it can use the index.
        await session.execute(text("SET LOCAL enable_seqscan = off"))
        plan = "\n".join(
            row[0]
            for row in await session.execute(
                text(
                    "EXPLAIN SELECT id FROM spots WHERE status = 'active' "
                    "AND deleted_at IS NULL AND ST_DWithin(location, "
                    "ST_SetSRID(ST_MakePoint(21.2611, 48.7164), 4326)::geography, 501)"
                )
            )
        )

    assert "idx_spots_location" in plan


# Reservations


def _split_mock_bookings(reservations):
    """The mock's own spot bookings have no reservation in the memory repository; in
    the database every booking is a reservation (of the default test customer)."""
    reservation_ids = {reservation.id for reservation in _owner_reservations()}
    known = [r for r in reservations if r.id in reservation_ids]
    extra = sorted((r.spot_id, r.starts_at, r.ends_at) for r in reservations if r.id not in reservation_ids)
    return known, extra


MOCK_SPOT_BOOKINGS = sorted(
    (spot.id, booking.starts_at, booking.ends_at)
    for spot in MOCK_SPOTS
    for booking in spot.confirmed_bookings
)


async def test_owner_reservations_match_the_memory_repository(repository):
    known, extra = _split_mock_bookings(await repository.get_owner_reservations())

    assert known == await _memory_repository().get_owner_reservations()
    assert extra == [b for b in MOCK_SPOT_BOOKINGS if b[0] in MOCK_OWNER_SPOT_IDS]


async def test_customer_reservations_match_the_memory_repository(repository):
    memory = _memory_repository()
    extras = []
    for customer_id in (1, 2, 3, 4):
        known, extra = _split_mock_bookings(await repository.get_reservations(customer_id))
        assert known == await memory.get_reservations(customer_id), customer_id
        extras += extra

    assert sorted(extras) == MOCK_SPOT_BOOKINGS


async def test_reservation_is_found_only_for_its_customer(repository):
    reservation = _owner_reservations()[0]

    assert await repository.get_reservation(reservation.id, reservation.customer_id) == reservation
    assert await repository.get_reservation(reservation.id, reservation.customer_id + 1) is None
    assert await repository.get_reservation(9999, reservation.customer_id) is None


async def test_reservation_by_attempt_id(repository):
    reservation = _owner_reservations()[-1]

    assert await repository.get_reservation_by_attempt_id(reservation.attempt_id) == reservation
    assert await repository.get_reservation_by_attempt_id("never-used") is None


async def test_withdrawn_booking_is_not_active(database, repository):
    reservation = _owner_reservations()[0]
    await _set(
        database,
        update(Booking)
        .where(Booking.id == reservation.id)
        .values(status="withdrawn", cancelled_at=NOW),
    )

    async with database() as session:
        stored = await SqlSpotRepository(session).get_reservation(
            reservation.id, reservation.customer_id
        )
        spot = await SqlSpotRepository(session).get_by_id(reservation.spot_id)
    assert stored.state == "cancelled"
    assert reservation.id not in [b.reservation_id for b in spot.confirmed_bookings]


# Customers, registration, notifications


async def test_customer_contact(database, repository):
    assert await repository.get_customer_contact(2) == await _memory_repository().get_customer_contact(2)
    assert await repository.get_customer_contact(9999) is None

    await _set(database, update(User).where(User.id == 2).values(phone=None))
    async with database() as session:
        contact = await SqlSpotRepository(session).get_customer_contact(2)
    assert contact.phone is None


async def test_owner_registration_counts_only_when_completed(database, repository):
    assert await repository.is_owner_registration_complete() is True
    assert await repository.get_owner_provider_type() == "private"

    await _set(
        database,
        update(User)
        .where(User.id == DEMO_OWNER_ID)
        .values(owner_registration_completed_at=None),
    )
    async with database() as session:
        incomplete = SqlSpotRepository(session)
        assert await incomplete.is_owner_registration_complete() is False
        assert await incomplete.get_owner_provider_type() is None


async def test_notifications_are_newest_first_and_per_customer(repository):
    first = await repository.add_notification(1, kind="code_changed", title="A", body="a")
    second = await repository.add_notification(1, kind="booking_cancelled", title="B", body="b")
    await repository.add_notification(2, kind="code_changed", title="C", body="c")

    notifications = await repository.get_notifications(1)

    assert [n.id for n in notifications] == [second.id, first.id]
    assert notifications[0].is_read is False
    assert notifications[0].created_at.tzinfo is not None
    assert await repository.get_notifications(3) == []


async def test_write_side_is_not_implemented_yet(repository):
    with pytest.raises(NotImplementedError, match="read-only"):
        await repository.save(SPOTS[1])
    with pytest.raises(NotImplementedError, match="read-only"):
        await repository.mark_notification_read(1, 1, True)


# Releasing entry codes


@pytest.mark.parametrize(
    ("spot_id", "starts_in", "paid_late", "released"),
    [
        (CODE_SPOT_ID, dt.timedelta(minutes=5), False, True),
        (CODE_SPOT_ID, dt.timedelta(minutes=6), False, False),
        (CODE_SPOT_ID, dt.timedelta(days=2), True, True),
        # Started, not finished yet
        (CODE_SPOT_ID, dt.timedelta(minutes=-30), False, True),
        # Finished: never released afterwards
        (CODE_SPOT_ID, dt.timedelta(hours=-2), False, False),
        (BARRIER_SPOT_ID, dt.timedelta(minutes=1), False, False),
    ],
)
async def test_code_release_matches_the_memory_repository(
    sql_database_url, spot_id, starts_in, paid_late, released
):
    reservation = _reservation(spot_id, NOW + starts_in, paid_late=paid_late)
    await load_test_data(sql_database_url, reservations=[reservation])
    memory = MemorySpotRepository(reservations=(reservation,))
    await memory.release_due_entry_codes(NOW)

    engine = create_test_engine(sql_database_url)
    try:
        async with AsyncSession(engine) as session, session.begin():
            sql = SqlSpotRepository(session)
            await sql.release_due_entry_codes(NOW)
            await sql.release_due_entry_codes(NOW)  # a second pass changes nothing
            stored = await sql.get_reservation(reservation.id, DEMO_CUSTOMER_ID)
            notifications = await sql.get_notifications(DEMO_CUSTOMER_ID)
    finally:
        await engine.dispose()

    expected = await memory.get_reservation(reservation.id, DEMO_CUSTOMER_ID)
    assert stored.entry_code_released is expected.entry_code_released is released
    assert [n.kind for n in notifications] == ["code_released"] * released
    if released:
        assert stored.entry_code == SPOTS[spot_id].entry_code


async def test_parallel_code_releases_notify_once(sql_database_url):
    reservation = _reservation(CODE_SPOT_ID, NOW + dt.timedelta(minutes=2))
    await load_test_data(sql_database_url, reservations=[reservation])
    engine = create_test_engine(sql_database_url)

    async def release() -> None:
        async with AsyncSession(engine) as session, session.begin():
            await SqlSpotRepository(session).release_due_entry_codes(NOW)

    try:
        await asyncio.gather(*(release() for _ in range(5)))
        async with AsyncSession(engine) as session:
            notifications = await SqlSpotRepository(session).get_notifications(DEMO_CUSTOMER_ID)
    finally:
        await engine.dispose()

    assert len(notifications) == 1


# The API in db mode


def test_db_mode_commits_each_request_before_answering(sql_database_url, monkeypatch):
    """GET /api/notifications releases a due code; the notification it writes is
    committed, so the next request sees it."""
    from app.api import deps
    from app.core.config import settings
    from app.main import app

    now = dt.datetime.now(dt.UTC)
    reservation = _reservation(CODE_SPOT_ID, now + dt.timedelta(minutes=2))
    asyncio.run(load_test_data(sql_database_url, reservations=[reservation]))

    def sessions() -> AsyncSession:
        """A session per request on the test database, like AsyncSessionLocal."""
        return _DisposingSession(create_test_engine(sql_database_url))

    monkeypatch.setattr(settings, "DATA_SOURCE", "db")
    monkeypatch.setattr(deps, "AsyncSessionLocal", sessions)
    # The background release would use the real DATABASE_URL.
    monkeypatch.setattr("app.main._release_in_database", _no_release)

    with TestClient(app) as client:
        first = client.get("/api/notifications")
        second = client.get("/api/notifications")
        reservations = client.get("/api/reservations")

    assert first.status_code == second.status_code == 200
    assert [n["kind"] for n in second.json()] == ["code_released"]
    assert second.json() == first.json()
    assert reservations.status_code == 200
    released = next(r for r in reservations.json() if r["id"] == reservation.id)
    assert released["entry_code"] == SPOTS[CODE_SPOT_ID].entry_code

    async def count() -> int:
        engine = create_test_engine(sql_database_url)
        try:
            async with AsyncSession(engine) as session:
                return len((await session.scalars(Notification.__table__.select())).all())
        finally:
            await engine.dispose()

    assert asyncio.run(count()) == 1


async def _no_release(now) -> None:
    return None


class _DisposingSession(AsyncSession):
    def __init__(self, engine):
        super().__init__(engine, expire_on_commit=False)
        self._engine = engine

    async def close(self) -> None:
        await super().close()
        await self._engine.dispose()
