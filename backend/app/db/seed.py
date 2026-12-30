"""Fill the database with the demo data of the mock backend and frontend.

Run it from the backend folder, with the virtual environment active:

    python -m app.db.seed                 # only works on an empty database
    python -m app.db.seed --reset         # deletes everything first, then seeds
    python -m app.db.seed --reset --allow-remote  # the same on a non-local database

--reset only runs on a local database (localhost, 127.0.0.1 or ::1) unless
--allow-remote is given. --yes only skips the confirmation question.

The spots come from app/mock/spots.py and the users from app/mock/customers.py.
The vehicles and bookings 1 to 8 are copied from frontend/src/api/mock. Bookings
from 9 on are the demo reservations at the demo owner's spots from
app/mock/reservations.py, placed around the time the seed runs, so the owner
overview has data. Ids are kept the same as in the mock data.
"""

import argparse
import asyncio
import datetime as dt
from dataclasses import dataclass, field
from decimal import Decimal

from geoalchemy2 import WKTElement
from sqlalchemy import func, select, text
from sqlalchemy.engine import make_url

from app.core.config import settings
from app.db.session import AsyncSessionLocal, engine
from app.domain.spot import Spot as MockSpot
from app.mock.customers import MOCK_CUSTOMERS
from app.mock.reservations import demo_owner_reservations
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS
from app.models import (
    Booking,
    Spot,
    SpotAvailabilityOverride,
    SpotPhoto,
    SpotWeeklyWindow,
    User,
    Vehicle,
)

DEMO_USER_ID = 1  # customer and owner of the spots in MOCK_OWNER_SPOT_IDS
# Users 2 to 4 are the customers of the demo owner's reservations (app/mock/customers.py).
# A spot's provider type comes from its owner, so the other spots need one
# private and one business owner.
PRIVATE_OWNER_ID = 5  # Marta, owner of the other private spots
BUSINESS_OWNER_ID = 6  # owner of the business spots
# The demo owner's listings are private (app/mock/spots.py, frontend ownerSpots.js).
DEMO_OWNER_PROVIDER_TYPE = "private"

# The mock customers have only a first name and a phone; the database also needs these.
_CUSTOMER_DETAILS = {
    # No sample photo: without one the app shows the initials in a coloured circle.
    1: ("Drevený", "dano.drevo@example.com", None),
    2: ("Kováč", "marek.kovac@example.com", None),
    3: ("Horváthová", "jana.horvathova@example.com", None),
    4: ("Novák", "peter.novak@example.com", None),
}

# The only hosts on which --reset may delete data without --allow-remote.
LOCAL_HOSTS = frozenset({"localhost", "127.0.0.1", "::1"})

# spots.capacity allows 1 to 10, the same as the API. Mock spot 21 has 67.
MAX_CAPACITY = 10

WEEKDAY_INDEX = {"mon": 0, "tue": 1, "wed": 2, "thu": 3, "fri": 4, "sat": 5, "sun": 6}

# Children first, so that TRUNCATE and the order of inserts are easy to follow.
TABLES = (
    "parking_prediction_data",
    "bookings",
    "notifications",
    "vehicles",
    "spot_availability_overrides",
    "spot_weekly_windows",
    "spot_photos",
    "spots",
    "users",
)

# Copied from frontend/src/api/mock/bookings.js:
# (id, spot_id, reference, starts_at, ends_at, amount, status, vehicle plate)
MOCK_BOOKINGS = (
    (1, 3, "PP-2026-0142", "2026-12-14T08:00:00+01:00",
     "2026-12-14T11:00:00+01:00", "2.40", "confirmed", "BA 123 AB"),
    (2, 7, "PP-2026-0143", "2026-12-15T08:00:00+01:00",
     "2026-12-15T12:00:00+01:00", "4.00", "confirmed", "BA 123 AB"),
    (3, 4, "PP-2026-0151", "2026-12-18T09:00:00+01:00",
     "2026-12-18T11:30:00+01:00", "3.00", "confirmed", "KE 456 CD"),
    (4, 10, "PP-2026-0118", "2026-12-11T17:00:00+01:00",
     "2026-12-11T19:00:00+01:00", "2.20", "cancelled", "BA 123 AB"),
    (5, 3, "PP-2026-0097", "2026-12-06T08:00:00+01:00",
     "2026-12-06T11:00:00+01:00", "2.40", "confirmed", "BA 123 AB"),
    (6, 7, "PP-2026-0081", "2026-11-30T08:00:00+01:00",
     "2026-11-30T12:00:00+01:00", "4.00", "confirmed", "BA 123 AB"),
    (7, 4, "PP-2026-0076", "2026-11-27T09:00:00+01:00",
     "2026-11-27T11:30:00+01:00", "3.00", "confirmed", "KE 456 CD"),
    (8, 16, "PP-2026-0052", "2026-11-14T07:30:00+01:00",
     "2026-11-14T15:00:00+01:00", "9.75", "confirmed", "BA 123 AB"),
)


@dataclass
class SeedRows:
    users: list[User] = field(default_factory=list)
    spots: list[Spot] = field(default_factory=list)
    photos: list[SpotPhoto] = field(default_factory=list)
    weekly_windows: list[SpotWeeklyWindow] = field(default_factory=list)
    overrides: list[SpotAvailabilityOverride] = field(default_factory=list)
    vehicles: list[Vehicle] = field(default_factory=list)
    bookings: list[Booking] = field(default_factory=list)


def check_reset_allowed(host: str | None, reset: bool, allow_remote: bool) -> str | None:
    """Return why the run must stop, or None when it may go on.

    Only --reset deletes data, so seeding without it is allowed on any host. A
    missing host (for example a Unix socket) is not known to be local, so it
    counts as remote.
    """
    if not reset or allow_remote or host in LOCAL_HOSTS:
        return None
    return (
        f"Refusing --reset: the database host is {host!r}, not a local one "
        f"({', '.join(sorted(LOCAL_HOSTS))}). "
        "Run again with --allow-remote to delete all data on this database."
    )


def add_spot_rows(rows: SeedRows, mock: MockSpot, owner_id: int) -> None:
    """Add one spot with its photos, weekly windows and one-off or blocked days.

    Its bookings are not included. The tests use this too, to load other spots.
    """
    rows.spots.append(
        Spot(
            id=mock.id,
            owner_id=owner_id,
            name=mock.name,
            district=mock.district,
            city=mock.city,
            address=mock.address,
            location=WKTElement(
                f"POINT({mock.longitude} {mock.latitude})",
                srid=4326,
            ),
            spot_type=mock.spot_type,
            entry_method=mock.entry_method,
            max_vehicle_height_cm=mock.max_vehicle_height_cm,
            capacity=min(mock.capacity, MAX_CAPACITY),
            description=mock.description[:200],
            entry_code=mock.entry_code,
            price_per_hour=Decimal(str(mock.price)),
            status=mock.status,
            deleted_at=None,
        )
    )
    for position, url in enumerate(mock.photos[:3], start=1):
        rows.photos.append(SpotPhoto(spot_id=mock.id, url=url, position=position))
    for window in mock.availability.windows:
        rows.weekly_windows.append(
            SpotWeeklyWindow(
                spot_id=mock.id,
                day_of_week=WEEKDAY_INDEX[window.day],
                start_time=window.starts_at,
                end_time=window.ends_at,
            )
        )
    for one_off in mock.one_off_windows:
        rows.overrides.append(
            SpotAvailabilityOverride(
                spot_id=mock.id,
                date=one_off.date,
                kind="one_off",
                start_time=one_off.starts_at,
                end_time=one_off.ends_at,
            )
        )
    for blocked_date in mock.blocked_dates:
        rows.overrides.append(
            SpotAvailabilityOverride(
                spot_id=mock.id,
                date=blocked_date,
                kind="blocked",
            )
        )


def build_rows(now: dt.datetime | None = None) -> SeedRows:
    """Build all rows in memory. Nothing here touches the database.

    `now` places the demo owner's reservations; it defaults to the current time.
    """
    rows = SeedRows()
    current_time = now or dt.datetime.now(dt.UTC)

    rows.users = [
        User(
            id=user_id,
            first_name=contact.first_name,
            last_name=_CUSTOMER_DETAILS[user_id][0],
            email=_CUSTOMER_DETAILS[user_id][1],
            phone=contact.phone,
            photo_url=_CUSTOMER_DETAILS[user_id][2],
        )
        for user_id, contact in sorted(MOCK_CUSTOMERS.items())
    ]
    # Owners have a completed registration, so their spots can be active.
    demo_owner = rows.users[DEMO_USER_ID - 1]
    demo_owner.provider_type = DEMO_OWNER_PROVIDER_TYPE
    demo_owner.owner_registration_completed_at = current_time
    rows.users += [
        User(
            id=PRIVATE_OWNER_ID,
            first_name="Marta",
            last_name="Parkovacia",
            email="marta.parkovacia@example.com",
            provider_type="private",
            owner_registration_completed_at=current_time,
        ),
        User(
            id=BUSINESS_OWNER_ID,
            first_name="Róbert",
            last_name="Garážnik",
            email="robert.garaznik@example.com",
            provider_type="business",
            owner_registration_completed_at=current_time,
        ),
    ]
    owner_by_provider_type = {"private": PRIVATE_OWNER_ID, "business": BUSINESS_OWNER_ID}

    for mock in MOCK_SPOTS:
        owner_id = (
            DEMO_USER_ID
            if mock.id in MOCK_OWNER_SPOT_IDS
            else owner_by_provider_type[mock.provider_type]
        )
        add_spot_rows(rows, mock, owner_id)

    # Copied from frontend/src/api/mock/vehicles.js.
    rows.vehicles = [
        Vehicle(
            id=1,
            user_id=DEMO_USER_ID,
            brand="Lamborghini",
            model="Huracán",
            plate="KE 456 CD",
            color="Modrá",
            year=2016,
            photo_url="/mock-images/car-lamborghini-huracan.jpg",
            is_default=True,
        ),
        Vehicle(
            id=2,
            user_id=DEMO_USER_ID,
            brand="Volkswagen",
            model="Tiguan",
            plate="BA 123 AB",
            color="Biela",
            year=2022,
            photo_url="/mock-images/car-volkswagen-tiguan.jpg",
            is_default=False,
        ),
    ]
    vehicles_by_plate = {vehicle.plate: vehicle for vehicle in rows.vehicles}

    for (
        booking_id,
        spot_id,
        reference,
        starts_at,
        ends_at,
        amount,
        status,
        plate,
    ) in MOCK_BOOKINGS:
        vehicle = vehicles_by_plate[plate]
        starts = dt.datetime.fromisoformat(starts_at)
        paid_at = starts - dt.timedelta(days=1)
        price = Decimal(amount)
        rows.bookings.append(
            Booking(
                id=booking_id,
                reference=reference,
                spot_id=spot_id,
                customer_id=DEMO_USER_ID,
                vehicle_id=vehicle.id,
                vehicle_name=f"{vehicle.brand} {vehicle.model}",
                vehicle_plate=vehicle.plate,
                starts_at=starts,
                ends_at=dt.datetime.fromisoformat(ends_at),
                # The mock amounts have no fee or VAT breakdown.
                spot_price=price,
                platform_fee=Decimal("0.00"),
                vat=Decimal("0.00"),
                amount=price,
                status=status,
                paid_at=paid_at,
                paid_late=False,
                entry_code_released=False,
                cancelled_at=paid_at + dt.timedelta(hours=12)
                if status == "cancelled"
                else None,
                created_at=paid_at,
            )
        )

    first_demo_id = max(booking_id for booking_id, *_ in MOCK_BOOKINGS) + 1
    for offset, reservation in enumerate(
        demo_owner_reservations(MOCK_SPOTS, MOCK_OWNER_SPOT_IDS, current_time)
    ):
        spot_price = Decimal(str(reservation.owner_earnings))
        amount = Decimal(str(reservation.amount))
        rows.bookings.append(
            Booking(
                id=first_demo_id + offset,
                reference=f"PP-DEMO-{offset + 1:04d}",
                attempt_id=reservation.attempt_id,
                spot_id=reservation.spot_id,
                customer_id=reservation.customer_id,
                # The demo customers have no vehicles in the database, only the plate.
                vehicle_id=None,
                vehicle_name=None,
                vehicle_plate=reservation.vehicle_plate,
                starts_at=reservation.starts_at,
                ends_at=reservation.ends_at,
                spot_price=spot_price,
                platform_fee=amount - spot_price,
                vat=Decimal("0.00"),
                amount=amount,
                status="confirmed",
                paid_at=reservation.paid_at,
                paid_late=reservation.paid_late,
                entry_code_released=False,
                cancelled_at=None,
                created_at=reservation.paid_at,
            )
        )

    return rows


async def run(reset: bool, assume_yes: bool, allow_remote: bool = False) -> None:
    url = make_url(settings.DATABASE_URL)
    print(f"Database: {url.host}:{url.port}/{url.database}")

    # Before the first query: nothing may touch a remote database by mistake.
    refusal = check_reset_allowed(url.host, reset, allow_remote)
    if refusal is not None:
        print(refusal)
        raise SystemExit(1)

    async with AsyncSessionLocal() as session:
        user_count = (
            await session.execute(select(func.count()).select_from(User))
        ).scalar_one()

        if user_count and not reset:
            print("The database already has data, nothing was changed.")
            print("Run with --reset to delete it and seed again.")
            raise SystemExit(1)

        if reset:
            if not assume_yes:
                answer = input("This DELETES ALL DATA in this database. Type yes: ")
                if answer.strip().lower() != "yes":
                    print("Cancelled, nothing was changed.")
                    raise SystemExit(1)
            await session.execute(
                text(f"TRUNCATE TABLE {', '.join(TABLES)} RESTART IDENTITY CASCADE")
            )

        rows = build_rows()
        # Insert parents before children and flush each group, so the
        # foreign keys always find their rows.
        for group in (
            rows.users,
            rows.spots,
            rows.photos,
            rows.weekly_windows,
            rows.overrides,
            rows.vehicles,
            rows.bookings,
        ):
            session.add_all(group)
            await session.flush()

        # The ids were set by hand, so move every id counter after the highest
        # one. Otherwise the first new row would get id 1 and fail.
        for table in TABLES:
            await session.execute(
                text(
                    f"SELECT setval(pg_get_serial_sequence('{table}', 'id'),"
                    f" COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM {table}"
                )
            )

        await session.commit()

    print(
        f"Seeded {len(rows.users)} users, {len(rows.spots)} spots, "
        f"{len(rows.photos)} photos, {len(rows.weekly_windows)} weekly windows, "
        f"{len(rows.vehicles)} vehicles and {len(rows.bookings)} bookings."
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed the demo data.")
    parser.add_argument(
        "--reset",
        action="store_true",
        help="delete all data in the database before seeding",
    )
    parser.add_argument(
        "--yes",
        action="store_true",
        help="do not ask for confirmation with --reset",
    )
    parser.add_argument(
        "--allow-remote",
        action="store_true",
        help="allow --reset on a database that is not on localhost",
    )
    args = parser.parse_args()

    async def _main() -> None:
        try:
            await run(
                reset=args.reset,
                assume_yes=args.yes,
                allow_remote=args.allow_remote,
            )
        finally:
            await engine.dispose()

    asyncio.run(_main())


if __name__ == "__main__":
    main()
