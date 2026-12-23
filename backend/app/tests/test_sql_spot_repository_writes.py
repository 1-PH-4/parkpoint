"""The write side of SqlSpotRepository against a real PostgreSQL + PostGIS test database.

Skipped unless TEST_DATABASE_URL is set (see app/tests/sql_helpers.py). The
parallel tests run the real services in separate transactions at the same
time, the way two requests would: the spot row lock must let only the allowed
number of them through.
"""

import asyncio
import datetime as dt
from dataclasses import replace
from zoneinfo import ZoneInfo

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.spot import DayAvailability, WeeklyAvailability
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS
from app.models import Booking, Notification, User
from app.models import Spot as SpotRow
from app.repositories.spots import DEMO_CUSTOMER_ID
from app.repositories.sql_spots import DEMO_OWNER_ID, SqlSpotRepository
from app.schemas.availability import OneOffWindowWrite, WeeklyScheduleWrite
from app.schemas.reservation import ReservationCreate
from app.schemas.spot_creation import (
    OwnerRegistrationCompletion,
    OwnerSpotUpdate,
    SpotCreate,
)
from app.services.one_off_windows import add_one_off_window
from app.services.owner_registration import complete_owner_registration
from app.services.owner_spot_delete import OwnerSpotHasReservations, delete_owner_spot
from app.services.owner_spot_update import update_owner_spot
from app.services.reservations import (
    ReservationAlreadyCancelled,
    ReservationConflict,
    cancel_reservation,
    create_reservation,
)
from app.services.spot_availability import block_weekly_window
from app.services.spot_creation import create_spot
from app.services.spot_status import OwnerSpotNotFound, update_spot_status
from app.services.weekly_schedule import replace_weekly_schedule
from app.tests.sql_helpers import create_test_engine, load_test_data, use_db_mode

pytestmark = pytest.mark.anyio

LOCAL = ZoneInfo("Europe/Bratislava")
TEST_SPOT_ID = 50
ALL_DAY = WeeklyAvailability(
    windows=tuple(
        DayAvailability(day=day, starts_at=dt.time(0, 0), ends_at=dt.time(0, 0))
        for day in ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
    )
)
ROUNDS = 5  # parallel tests repeat, so a lucky ordering cannot hide a race


def _test_spot(**changes):
    """A free-entry spot of the demo owner, open all day every day."""
    base = replace(
        MOCK_SPOTS[1],
        id=TEST_SPOT_ID,
        name="Test spot",
        capacity=1,
        entry_method="free",
        entry_code=None,
        availability=ALL_DAY,
        one_off_windows=(),
        blocked_dates=(),
        confirmed_bookings=(),
        status="active",
        provider_type="private",
    )
    return replace(base, **changes)


def _tomorrow(hour: int) -> dt.datetime:
    day = dt.datetime.now(LOCAL).date() + dt.timedelta(days=1)
    return dt.datetime.combine(day, dt.time(hour), tzinfo=LOCAL)


def _booking(attempt_id: str, *, hour: int = 10, plate: str = "KE 111 AA") -> ReservationCreate:
    return ReservationCreate(
        spot_id=TEST_SPOT_ID,
        starts_at=_tomorrow(hour),
        ends_at=_tomorrow(hour + 1),
        vehicle_plate=plate,
        attempt_id=attempt_id,
    )


@pytest.fixture
async def engine(sql_database_url):
    engine = create_test_engine(sql_database_url)
    try:
        yield engine
    finally:
        await engine.dispose()


async def _load(url, spot=None):
    await load_test_data(
        url,
        spots=(*MOCK_SPOTS, spot or _test_spot()),
        owner_spot_ids=(*MOCK_OWNER_SPOT_IDS, TEST_SPOT_ID),
    )


async def _in_transaction(engine, action):
    """Run action(repository) in its own committed transaction, like one request."""
    async with AsyncSession(engine, expire_on_commit=False) as session, session.begin():
        return await action(SqlSpotRepository(session))


async def _parallel(engine, *actions):
    return await asyncio.gather(
        *(_in_transaction(engine, action) for action in actions),
        return_exceptions=True,
    )


async def _count(engine, model, *conditions) -> int:
    async with AsyncSession(engine) as session:
        return (
            await session.execute(select(func.count()).select_from(model).where(*conditions))
        ).scalar_one()


def _book(payload):
    return lambda repository: create_reservation(repository, payload)


# Parallel requests


@pytest.mark.parametrize("round_", range(ROUNDS))
async def test_last_free_place_is_booked_only_once(sql_database_url, engine, round_):
    await _load(sql_database_url)

    results = await _parallel(
        engine,
        _book(_booking("first", plate="KE 111 AA")),
        _book(_booking("second", plate="KE 222 BB")),
    )

    assert sum(not isinstance(r, Exception) for r in results) == 1
    assert sum(isinstance(r, ReservationConflict) for r in results) == 1
    assert await _count(engine, Booking, Booking.spot_id == TEST_SPOT_ID) == 1


async def test_parallel_bookings_fill_the_capacity_and_no_more(sql_database_url, engine):
    await _load(sql_database_url, _test_spot(capacity=3))

    results = await _parallel(
        engine, *(_book(_booking(f"attempt-{n}", plate=f"KE {n:03d} AA")) for n in range(6))
    )

    assert sum(not isinstance(r, Exception) for r in results) == 3
    assert all(isinstance(r, ReservationConflict) for r in results if isinstance(r, Exception))
    assert await _count(engine, Booking, Booking.spot_id == TEST_SPOT_ID) == 3


async def test_bookings_that_do_not_overlap_all_succeed(sql_database_url, engine):
    await _load(sql_database_url)

    results = await _parallel(
        engine, *(_book(_booking(f"hour-{hour}", hour=hour)) for hour in (8, 10, 12))
    )

    assert not any(isinstance(r, Exception) for r in results)


async def test_the_same_payment_sent_twice_in_parallel_books_once(sql_database_url, engine):
    await _load(sql_database_url)
    payload = _booking("double-click")

    first, second = await _parallel(engine, _book(payload), _book(payload))

    assert not isinstance(first, Exception) and not isinstance(second, Exception)
    assert first.id == second.id
    assert await _count(engine, Booking, Booking.attempt_id == "double-click") == 1


@pytest.mark.parametrize("round_", range(ROUNDS))
async def test_a_spot_is_never_both_deleted_and_newly_booked(sql_database_url, engine, round_):
    await _load(sql_database_url)

    booking, deletion = await _parallel(
        engine,
        _book(_booking("late-booking")),
        lambda repository: delete_owner_spot(repository, TEST_SPOT_ID),
    )

    booked = not isinstance(booking, Exception)
    deleted = not isinstance(deletion, Exception)
    assert booked != deleted
    if booked:
        assert isinstance(deletion, OwnerSpotHasReservations)
    else:
        assert isinstance(booking, ReservationConflict)
    async with AsyncSession(engine) as session:
        deleted_at = await session.scalar(
            select(SpotRow.deleted_at).where(SpotRow.id == TEST_SPOT_ID)
        )
    assert (deleted_at is not None) is deleted


async def test_parallel_cancellations_cancel_and_notify_once(sql_database_url, engine):
    await _load(sql_database_url)
    reservation = await _in_transaction(engine, _book(_booking("to-cancel")))

    results = await _parallel(
        engine,
        *(lambda repository: cancel_reservation(repository, reservation.id) for _ in range(3)),
    )

    assert sum(not isinstance(r, Exception) for r in results) == 1
    assert sum(isinstance(r, ReservationAlreadyCancelled) for r in results) == 2
    assert await _count(engine, Notification, Notification.kind == "booking_cancelled") == 1


# Each write, stored and read back


async def test_cancelling_frees_the_place(sql_database_url, engine):
    await _load(sql_database_url)
    reservation = await _in_transaction(engine, _book(_booking("first")))
    await _in_transaction(engine, lambda r: cancel_reservation(r, reservation.id))

    again = await _in_transaction(engine, _book(_booking("after-cancel", plate="KE 222 BB")))

    assert again.status == "upcoming"
    async with AsyncSession(engine) as session:
        stored = await session.get(Booking, reservation.id)
    assert stored.status == "cancelled"
    assert stored.cancelled_at is not None


async def test_booking_is_stored_with_its_price_split(sql_database_url, engine):
    await _load(sql_database_url)

    reservation = await _in_transaction(engine, _book(_booking("priced")))

    async with AsyncSession(engine) as session:
        stored = await session.get(Booking, reservation.id)
    assert stored.customer_id == DEMO_CUSTOMER_ID
    assert stored.reference == f"PP-{reservation.id:06d}"
    assert float(stored.amount) == reservation.amount
    assert stored.spot_price + stored.platform_fee == stored.amount
    assert float(stored.spot_price) == _test_spot().price * 1


async def test_created_spot_reads_back_the_same(sql_database_url, engine):
    await _load(sql_database_url)
    payload = SpotCreate(
        name="Nové miesto",
        address="Hlavná 1, Košice",
        district="Staré Mesto",
        city="Košice",
        latitude=48.72,
        longitude=21.258,
        photos=["/mock-images/a.jpg", "/mock-images/b.jpg"],
        spot_type="covered",
        entry_method="code",
        capacity=2,
        entry_code="2468",
        description="",
        price=2.0,
        weekly_windows={"mon": {"from": "08:00", "to": "18:00"}, "sat": {"from": "22:00", "to": "02:00"}},
    )

    created = await _in_transaction(engine, lambda r: create_spot(r, payload))

    async def read(repository):
        return await repository.get_by_id(created.id), await repository.get_owner_spots()

    stored, owner_spots = await _in_transaction(engine, read)
    assert created.id > TEST_SPOT_ID
    assert replace(stored, latitude=0, longitude=0) == replace(created, latitude=0, longitude=0)
    assert stored.latitude == pytest.approx(48.72) and stored.longitude == pytest.approx(21.258)
    assert created.id in [spot.id for spot in owner_spots]


async def test_availability_changes_are_stored(sql_database_url, engine):
    weekdays_only = WeeklyAvailability(windows=ALL_DAY.windows[:5])
    await _load(sql_database_url, _test_spot(availability=weekdays_only))
    today = dt.datetime.now(LOCAL).date()
    next_saturday = today + dt.timedelta(days=(5 - today.weekday()) % 7 or 7)
    next_monday = today + dt.timedelta(days=(0 - today.weekday()) % 7 or 7)

    await _in_transaction(engine, lambda r: block_weekly_window(r, TEST_SPOT_ID, next_monday))
    await _in_transaction(
        engine,
        lambda r: add_one_off_window(
            r,
            TEST_SPOT_ID,
            OneOffWindowWrite(date=next_saturday, from_time=dt.time(9), to_time=dt.time(12)),
        ),
    )
    spot = await _in_transaction(engine, lambda r: r.get_by_id(TEST_SPOT_ID))

    assert spot.blocked_dates == (next_monday,)
    assert [(w.date, w.starts_at, w.ends_at) for w in spot.one_off_windows] == [
        (next_saturday, dt.time(9), dt.time(12))
    ]

    await _in_transaction(
        engine,
        lambda r: replace_weekly_schedule(
            r,
            TEST_SPOT_ID,
            WeeklyScheduleWrite(
                windows=[{"day": "mon", "from": "07:00", "to": "19:00"}],
            ),
        ),
    )
    spot = await _in_transaction(engine, lambda r: r.get_by_id(TEST_SPOT_ID))
    assert spot.availability.windows == (
        DayAvailability(day="mon", starts_at=dt.time(7), ends_at=dt.time(19)),
    )
    assert spot.blocked_dates == (next_monday,)


async def test_pausing_keeps_confirmed_bookings(sql_database_url, engine):
    await _load(sql_database_url)
    reservation = await _in_transaction(engine, _book(_booking("kept")))

    await _in_transaction(engine, lambda r: update_spot_status(r, TEST_SPOT_ID, "paused"))

    spot = await _in_transaction(engine, lambda r: r.get_by_id(TEST_SPOT_ID))
    assert spot.status == "paused"
    assert [b.reservation_id for b in spot.confirmed_bookings] == [reservation.id]


async def test_changed_code_reaches_released_reservations_with_a_notification(
    sql_database_url, engine
):
    await _load(sql_database_url, _test_spot(entry_method="code", entry_code="1111"))
    # Starts at the next half hour, within 60 minutes: a late payment, so the code
    # is released right after booking.
    now = dt.datetime.now(dt.UTC) + dt.timedelta(minutes=1)
    start = now.replace(minute=0, second=0, microsecond=0) + dt.timedelta(
        minutes=30 if now.minute < 30 else 60
    )
    payload = ReservationCreate(
        spot_id=TEST_SPOT_ID,
        starts_at=start,
        ends_at=start + dt.timedelta(hours=1),
        vehicle_plate="KE 333 CC",
        attempt_id="code-change",
    )
    reservation = await _in_transaction(engine, _book(payload))
    assert reservation.entry_code == "1111"

    await _in_transaction(
        engine, lambda r: update_owner_spot(r, TEST_SPOT_ID, OwnerSpotUpdate(entry_code="2222"))
    )

    async def read(repository):
        return (
            await repository.get_reservation(reservation.id, DEMO_CUSTOMER_ID),
            [n.kind for n in await repository.get_notifications(DEMO_CUSTOMER_ID)],
        )

    stored, kinds = await _in_transaction(engine, read)
    assert stored.entry_code == "2222"
    assert sorted(kinds) == ["code_changed", "code_released"]


async def test_deleted_spot_keeps_the_first_deletion_time(sql_database_url, engine):
    await _load(sql_database_url)
    await _in_transaction(engine, lambda r: delete_owner_spot(r, TEST_SPOT_ID))

    async with AsyncSession(engine) as session:
        deleted_at = await session.scalar(
            select(SpotRow.deleted_at).where(SpotRow.id == TEST_SPOT_ID)
        )
    spot = await _in_transaction(engine, lambda r: r.get_by_id(TEST_SPOT_ID))
    assert deleted_at is not None
    assert spot.deleted is True
    with pytest.raises(OwnerSpotNotFound):
        await _in_transaction(engine, lambda r: delete_owner_spot(r, TEST_SPOT_ID))
    async with AsyncSession(engine) as session:
        assert await session.scalar(
            select(SpotRow.deleted_at).where(SpotRow.id == TEST_SPOT_ID)
        ) == deleted_at


async def test_owner_registration_is_stored(sql_database_url, engine):
    await _load(sql_database_url)
    async with AsyncSession(engine) as session, session.begin():
        await session.execute(
            update(User)
            .where(User.id == DEMO_OWNER_ID)
            .values(provider_type=None, owner_registration_completed_at=None)
        )

    await _in_transaction(
        engine,
        lambda r: complete_owner_registration(
            r,
            OwnerRegistrationCompletion(
                provider_type="business",
                provider_details_complete=True,
                phone_complete=True,
                mock_payout_setup_complete=True,
                provider_declaration_accepted=True,
            ),
        ),
    )

    async def read(repository):
        return (
            await repository.is_owner_registration_complete(),
            await repository.get_owner_provider_type(),
            (await repository.get_by_id(TEST_SPOT_ID)).provider_type,
        )

    assert await _in_transaction(engine, read) == (True, "business", "business")


async def test_notification_is_marked_read_only_for_its_customer(sql_database_url, engine):
    await _load(sql_database_url)
    notification = await _in_transaction(
        engine, lambda r: r.add_notification(1, kind="code_changed", title="T", body="B")
    )

    read = await _in_transaction(engine, lambda r: r.mark_notification_read(1, notification.id, True))
    other = await _in_transaction(engine, lambda r: r.mark_notification_read(2, notification.id, False))

    assert read.is_read is True
    assert other is None
    stored = await _in_transaction(engine, lambda r: r.get_notifications(1))
    assert stored[0].is_read is True


# The API in db mode


def test_booking_flow_through_the_api_in_db_mode(sql_database_url, monkeypatch):
    from app.main import app

    asyncio.run(_load(sql_database_url))
    use_db_mode(monkeypatch, sql_database_url)
    body = _booking("api-booking").model_dump(mode="json")

    with TestClient(app) as client:
        created = client.post("/api/reservations", json=body)
        retried = client.post("/api/reservations", json=body)
        conflict = client.post(
            "/api/reservations", json=body | {"attempt_id": "api-other", "vehicle_plate": "X"}
        )
        cancelled = client.post(f"/api/reservations/{created.json()['id']}/cancel")
        notifications = client.get("/api/notifications").json()
        marked = client.patch(
            f"/api/notifications/{notifications[0]['id']}", json={"is_read": True}
        )
        missing = client.patch("/api/notifications/9999", json={"is_read": True})

    assert created.status_code == 201
    assert retried.status_code == 201 and retried.json()["id"] == created.json()["id"]
    assert conflict.status_code == 409
    assert cancelled.status_code == 200 and cancelled.json()["status"] == "cancelled"
    assert [n["kind"] for n in notifications] == ["booking_cancelled"]
    assert marked.status_code == 200 and marked.json()["is_read"] is True
    assert missing.status_code == 404


def test_failed_request_leaves_nothing_behind_in_db_mode(sql_database_url, monkeypatch):
    """A request that fails after writing rolls back everything it wrote."""
    from app.main import app
    from app.services import reservations

    asyncio.run(_load(sql_database_url))
    use_db_mode(monkeypatch, sql_database_url)

    def fail_after_insert(*args, **kwargs):
        raise RuntimeError("failure after the booking was inserted")

    monkeypatch.setattr(reservations, "_read", fail_after_insert)
    body = _booking("rolled-back").model_dump(mode="json")

    with TestClient(app, raise_server_exceptions=False) as client:
        response = client.post("/api/reservations", json=body)

    async def count():
        engine = create_test_engine(sql_database_url)
        try:
            return await _count(engine, Booking, Booking.attempt_id == "rolled-back")
        finally:
            await engine.dispose()

    assert response.status_code == 500
    assert asyncio.run(count()) == 0


def test_prices_are_stored_exactly_and_finer_ones_refused_in_db_mode(sql_database_url, monkeypatch):
    """Reviewer case: 0.004 used to reach the database, round to 0.00 and fail with 500."""
    from app.main import app

    asyncio.run(_load(sql_database_url))
    use_db_mode(monkeypatch, sql_database_url)

    with TestClient(app) as client:
        too_fine = client.patch(f"/api/spots/{TEST_SPOT_ID}", json={"price": 0.004})
        rounded = client.patch(f"/api/spots/{TEST_SPOT_ID}", json={"price": 1.255})
        exact = client.patch(f"/api/spots/{TEST_SPOT_ID}", json={"price": 1.25})

    async def stored_price():
        engine = create_test_engine(sql_database_url)
        try:
            async with AsyncSession(engine) as session:
                return await session.scalar(
                    select(SpotRow.price_per_hour).where(SpotRow.id == TEST_SPOT_ID)
                )
        finally:
            await engine.dispose()

    assert too_fine.status_code == rounded.status_code == 422
    assert exact.status_code == 200 and exact.json()["price"] == 1.25
    assert str(asyncio.run(stored_price())) == "1.25"

