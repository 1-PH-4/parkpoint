"""A real PostgreSQL + PostGIS test database for the SQL repository tests.

The tests run only when TEST_DATABASE_URL is set, and only against a local
database whose name ends with _test, so they can never touch the shared
database or Supabase. The schema comes from the migrations (alembic downgrade
base, then upgrade head), never from Base.metadata.create_all, so the
migration itself is tested too.
"""

import datetime as dt
from collections.abc import AsyncIterator, Iterable
from decimal import Decimal
from pathlib import Path

from alembic.config import Config
from sqlalchemy import text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.pool import NullPool

from alembic import command
from app.db.seed import TABLES, SeedRows, add_spot_rows
from app.domain.reservation import Reservation
from app.domain.spot import Spot
from app.mock.customers import MOCK_CUSTOMERS
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS
from app.models import Booking, User
from app.repositories.sql_spots import DEMO_OWNER_ID, SqlSpotRepository

TEST_HOSTS = frozenset({"localhost", "127.0.0.1"})
_BACKEND_DIR = Path(__file__).resolve().parents[2]

PRIVATE_OWNER_ID = 5
BUSINESS_OWNER_ID = 6
UNREGISTERED_OWNER_ID = 7  # owner of spots without a provider type
# Bookings without a customer in the test data belong to this customer.
DEFAULT_CUSTOMER_ID = 2


def configured_test_database_url() -> str | None:
    """From the environment or the shared .env, like every other setting."""
    from app.core.config import settings

    return settings.TEST_DATABASE_URL or None


def check_test_database_url(url: str) -> str | None:
    """The reason to refuse this URL, or None when it is safe to use."""
    parsed = make_url(url)
    if parsed.host not in TEST_HOSTS:
        return (
            f"TEST_DATABASE_URL must point to {' or '.join(sorted(TEST_HOSTS))}, "
            f"not {parsed.host!r}."
        )
    if not (parsed.database or "").endswith("_test"):
        return f"The test database name must end with _test, not {parsed.database!r}."
    return None


def migrate_test_database(url: str) -> None:
    """Rebuild the schema from the migrations. Runs outside any event loop."""
    config = Config(str(_BACKEND_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(_BACKEND_DIR / "alembic"))
    config.attributes["database_url"] = url
    command.downgrade(config, "base")
    command.upgrade(config, "head")


def create_test_engine(url: str):
    # NullPool: every test runs in its own event loop, and a pooled asyncpg
    # connection cannot move between loops.
    return create_async_engine(url, poolclass=NullPool)


def _users() -> list[User]:
    now = dt.datetime(2026, 1, 1, tzinfo=dt.UTC)
    users = [
        User(
            id=user_id,
            first_name=contact.first_name,
            last_name=contact.last_name,
            email=f"user{user_id}@example.com",
            phone=contact.phone,
        )
        for user_id, contact in sorted(MOCK_CUSTOMERS.items())
    ]
    users[DEMO_OWNER_ID - 1].provider_type = "private"
    users[DEMO_OWNER_ID - 1].owner_registration_completed_at = now
    users += [
        User(
            id=PRIVATE_OWNER_ID,
            first_name="Private",
            last_name="Owner",
            email="private.owner@example.com",
            provider_type="private",
            owner_registration_completed_at=now,
        ),
        User(
            id=BUSINESS_OWNER_ID,
            first_name="Business",
            last_name="Owner",
            email="business.owner@example.com",
            provider_type="business",
            owner_registration_completed_at=now,
        ),
        User(
            id=UNREGISTERED_OWNER_ID,
            first_name="New",
            last_name="Owner",
            email="new.owner@example.com",
        ),
    ]
    return users


def _owner_id(spot: Spot, owner_spot_ids: Iterable[int]) -> int:
    if spot.id in owner_spot_ids:
        return DEMO_OWNER_ID
    return {
        "private": PRIVATE_OWNER_ID,
        "business": BUSINESS_OWNER_ID,
        None: UNREGISTERED_OWNER_ID,
    }[spot.provider_type]


def _booking(
    *,
    booking_id: int,
    spot_id: int,
    customer_id: int,
    starts_at: dt.datetime,
    ends_at: dt.datetime,
    cancelled: bool = False,
    entry_code_released: bool = False,
    plate: str = "KE 000 TS",
    amount: float = 0.0,
    owner_earnings: float = 0.0,
    attempt_id: str | None = None,
    paid_at: dt.datetime | None = None,
    paid_late: bool = False,
) -> Booking:
    paid = paid_at or starts_at - dt.timedelta(days=1)
    spot_price = Decimal(str(owner_earnings))
    total = Decimal(str(amount))
    return Booking(
        id=booking_id,
        reference=f"PP-TEST-{booking_id:04d}",
        attempt_id=attempt_id,
        spot_id=spot_id,
        customer_id=customer_id,
        vehicle_plate=plate,
        starts_at=starts_at,
        ends_at=ends_at,
        spot_price=spot_price,
        platform_fee=total - spot_price,
        vat=Decimal("0.00"),
        amount=total,
        status="cancelled" if cancelled else "confirmed",
        paid_at=paid,
        paid_late=paid_late,
        entry_code_released=entry_code_released,
        cancelled_at=paid if cancelled else None,
        created_at=paid,
    )


async def load_test_data(
    url: str,
    *,
    spots: Iterable[Spot] = MOCK_SPOTS,
    owner_spot_ids: Iterable[int] = MOCK_OWNER_SPOT_IDS,
    reservations: Iterable[Reservation] = (),
) -> None:
    """Replace everything in the test database with these spots and reservations.

    The spots' own confirmed_bookings are stored as bookings too, so the data is
    the same as a MemorySpotRepository built from the same arguments.
    """
    spots = tuple(spots)
    owner_spot_ids = tuple(owner_spot_ids)
    rows = SeedRows()
    for spot in spots:
        add_spot_rows(rows, spot, _owner_id(spot, owner_spot_ids))

    bookings = [
        _booking(
            booking_id=reservation.id,
            spot_id=reservation.spot_id,
            customer_id=reservation.customer_id,
            starts_at=reservation.starts_at,
            ends_at=reservation.ends_at,
            cancelled=reservation.state == "cancelled",
            entry_code_released=reservation.entry_code_released,
            plate=reservation.vehicle_plate,
            amount=reservation.amount,
            owner_earnings=reservation.owner_earnings,
            attempt_id=reservation.attempt_id,
            paid_at=reservation.paid_at,
            paid_late=reservation.paid_late,
        )
        for reservation in reservations
    ]
    next_id = max((booking.id for booking in bookings), default=0) + 1
    for spot in spots:
        for booking in spot.confirmed_bookings:
            if booking.reservation_id is not None:
                continue  # stored with its reservation above
            bookings.append(
                _booking(
                    booking_id=next_id,
                    spot_id=spot.id,
                    customer_id=booking.customer_id or DEFAULT_CUSTOMER_ID,
                    starts_at=booking.starts_at,
                    ends_at=booking.ends_at,
                    cancelled=booking.status != "confirmed",
                    entry_code_released=booking.entry_code_released,
                )
            )
            next_id += 1

    engine = create_test_engine(url)
    try:
        async with AsyncSession(engine) as session, session.begin():
            await session.execute(
                text(f"TRUNCATE TABLE {', '.join(TABLES)} RESTART IDENTITY CASCADE")
            )
            for group in (
                _users(),
                rows.spots,
                rows.photos,
                rows.weekly_windows,
                rows.overrides,
                bookings,
            ):
                session.add_all(group)
                await session.flush()
            for table in TABLES:
                await session.execute(
                    text(
                        f"SELECT setval(pg_get_serial_sequence('{table}', 'id'),"
                        f" COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM {table}"
                    )
                )
    finally:
        await engine.dispose()


def rolled_back_repository_dependency(url: str):
    """A get_spot_repository override: every request reads the test data and
    leaves no change behind."""

    async def dependency() -> AsyncIterator[SqlSpotRepository]:
        engine = create_test_engine(url)
        try:
            async with engine.connect() as connection:
                transaction = await connection.begin()
                session = AsyncSession(bind=connection, expire_on_commit=False)
                try:
                    yield SqlSpotRepository(session)
                finally:
                    await session.close()
                    await transaction.rollback()
        finally:
            await engine.dispose()

    return dependency


class _DisposingSession(AsyncSession):
    """A session on its own engine, disposed of with the session."""

    def __init__(self, engine) -> None:
        super().__init__(engine, expire_on_commit=False)
        self._engine = engine

    async def close(self) -> None:
        await super().close()
        await self._engine.dispose()


async def _no_release(now: dt.datetime) -> None:
    return None


async def _no_history() -> None:
    return None


def use_db_mode(monkeypatch, url: str) -> None:
    """Run the app with DATA_SOURCE=db and the real get_spot_repository, but on
    the test database: every request gets its own committed transaction."""
    from app.api import deps
    from app.core.config import settings

    monkeypatch.setattr(settings, "DATA_SOURCE", "db")
    monkeypatch.setattr(deps, "AsyncSessionLocal", lambda: _DisposingSession(create_test_engine(url)))
    # The background tasks would use the real DATABASE_URL.
    monkeypatch.setattr("app.main._release_in_database", _no_release)
    monkeypatch.setattr("app.main._record_history", _no_history)

