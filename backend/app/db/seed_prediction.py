"""Fill the database with mock training data for the availability prediction.

It adds Košice spots (with photos and weekly windows), their bookings and
the rows of parking_prediction_data, all made from one simulation, so the three
tables agree. See app/db/prediction_data.py for how the data is made.

Run it from the backend folder, with the virtual environment active, after the
demo data is seeded (python -m app.db.seed), because the spots belong to the
seed's owners (users 5 and 6) and the bookings to its customers (users 2 to 4):

    python -m app.db.seed_prediction --dry-run     # only print what it would add
    python -m app.db.seed_prediction               # 40 spots, a year, 10000 rows
    python -m app.db.seed_prediction --rows 2000   # a smaller history

It only works on a local database unless --allow-remote is given, so mock data
cannot reach Supabase by accident. It only adds rows, never deletes or changes any. The history table is
append-only, so a second run needs --append and a different --seed (the booking
numbers PP-T00001, ... would repeat). To start again, run python -m app.db.seed
--reset. Reserved rows point to a booking, so every row can be traced. Bookings
that no history row points to are not written, the model would never see them.
"""

import argparse
import asyncio
import datetime as dt
from collections import Counter
from decimal import Decimal

from geoalchemy2 import WKTElement
from sqlalchemy import func, insert, select
from sqlalchemy.engine import make_url

from app.core.config import settings
from app.db.prediction_data import generate_dataset
from app.db.seed import BUSINESS_OWNER_ID, LOCAL_HOSTS, PRIVATE_OWNER_ID
from app.db.session import AsyncSessionLocal, engine
from app.models import (
    Booking,
    ParkingPredictionData,
    Spot,
    SpotPhoto,
    SpotWeeklyWindow,
    User,
)

OWNER_IDS = {"private": PRIVATE_OWNER_ID, "business": BUSINESS_OWNER_ID}
INSERT_BATCH = 1000


async def run(
    spots: int,
    rows: int,
    days: int,
    seed: int,
    append: bool,
    dry_run: bool,
    allow_remote: bool = False,
) -> None:
    url = make_url(settings.DATABASE_URL)
    print(f"Database: {url.host}:{url.port}/{url.database}")
    # Mock data must never reach a shared database (for example Supabase) by accident.
    if not dry_run and not allow_remote and url.host not in LOCAL_HOSTS:
        print("This is not a local database, so nothing was changed.")
        print("Run with --allow-remote only if you really mean to add mock data here.")
        raise SystemExit(1)

    data = generate_dataset(
        spots, rows, now=dt.datetime.now(dt.UTC), days=days, seed=seed
    )
    used = {row.booking_key for row in data.rows if row.booking_key}
    bookings = [booking for booking in data.bookings if booking.key in used]
    states = Counter(row.status for row in data.rows)
    summary = (
        f"{len(data.spots)} spots, {len(bookings)} bookings "
        f"({sum(b.status == 'cancelled' for b in bookings)} cancelled), "
        f"{len(data.rows)} history rows "
        f"({', '.join(f'{name} {n}' for name, n in sorted(states.items()))})"
    )
    if dry_run:
        print(f"Dry run, nothing was written: {summary}.")
        return

    async with AsyncSessionLocal() as session:
        users = set((await session.execute(select(User.id))).scalars())
        needed = {*OWNER_IDS.values(), 2, 3, 4}
        if not needed <= users:
            print("The seed users are missing. Run python -m app.db.seed first.")
            raise SystemExit(1)
        existing = (
            await session.execute(
                select(func.count()).select_from(ParkingPredictionData)
            )
        ).scalar_one()
        if existing and not append:
            print(
                f"The history table already has {existing} rows, nothing was changed."
            )
            print("Run with --append and a different --seed to add more.")
            raise SystemExit(1)

        spot_rows = {
            draft.key: Spot(
                owner_id=OWNER_IDS[draft.provider_type],
                name=draft.name,
                district=draft.district,
                address=draft.address,
                location=WKTElement(
                    f"POINT({draft.longitude} {draft.latitude})", srid=4326
                ),
                spot_type=draft.spot_type,
                entry_method=draft.entry_method,
                max_vehicle_height_cm=draft.max_vehicle_height_cm,
                capacity=draft.capacity,
                description=draft.description,
                entry_code=draft.entry_code,
                price_per_hour=draft.price,
                status=draft.status,
            )
            for draft in data.spots
        }
        # Parents first, and flush each group, so the ids exist for the next one.
        session.add_all(spot_rows.values())
        await session.flush()
        for draft in data.spots:
            spot_id = spot_rows[draft.key].id
            session.add(SpotPhoto(spot_id=spot_id, url=draft.photo, position=1))
            session.add_all(
                SpotWeeklyWindow(
                    spot_id=spot_id, day_of_week=day, start_time=start, end_time=end
                )
                for day, (start, end) in draft.windows.items()
            )

        booking_rows = {
            b.key: Booking(
                reference=b.reference,
                spot_id=spot_rows[b.spot_key].id,
                customer_id=b.customer_id,
                vehicle_id=None,
                vehicle_name=None,
                vehicle_plate=b.plate,
                starts_at=b.starts_at,
                ends_at=b.ends_at,
                spot_price=b.spot_price,
                platform_fee=b.platform_fee,
                vat=Decimal("0.00"),
                amount=b.amount,
                status=b.status,
                paid_at=b.created_at,
                paid_late=False,
                entry_code_released=b.status == "confirmed",
                cancelled_at=b.cancelled_at,
                created_at=b.created_at,
            )
            for b in bookings
        }
        session.add_all(booking_rows.values())
        await session.flush()

        history = [
            {
                "spot_id": spot_rows[row.spot_key].id,
                "booking_id": booking_rows[row.booking_key].id
                if row.booking_key
                else None,
                "starts_at": row.starts_at,
                "ends_at": row.ends_at,
                "status": row.status,
                "recorded_at": row.recorded_at,
            }
            for row in data.rows
        ]
        for start in range(0, len(history), INSERT_BATCH):
            await session.execute(
                insert(ParkingPredictionData), history[start : start + INSERT_BATCH]
            )
        await session.commit()

    print(f"Added {summary}.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed mock training data.")
    parser.add_argument("--spots", type=int, default=40, help="new spots in Košice")
    parser.add_argument("--rows", type=int, default=10000, help="history rows")
    parser.add_argument("--days", type=int, default=365, help="how far back to go")
    parser.add_argument("--seed", type=int, default=42, help="random seed")
    parser.add_argument(
        "--append",
        action="store_true",
        help="add to a history table that already has rows",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="print what would be added and change nothing",
    )
    parser.add_argument(
        "--allow-remote",
        action="store_true",
        help="allow a database that is not on this computer",
    )
    args = parser.parse_args()

    async def _main() -> None:
        try:
            await run(
                spots=args.spots,
                rows=args.rows,
                days=args.days,
                seed=args.seed,
                append=args.append,
                dry_run=args.dry_run,
                allow_remote=args.allow_remote,
            )
        finally:
            await engine.dispose()

    asyncio.run(_main())


if __name__ == "__main__":
    main()
