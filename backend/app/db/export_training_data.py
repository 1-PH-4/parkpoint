"""Read the training table for the availability prediction from the database.

One row of parking_prediction_data, joined with the spot (position, price, type) and
the booking (created and cancelled time). The same query works on the local
database and on Supabase, because it only reads the real tables. Deleted spots are left
out: nobody can book them, so the map must not show them as free.

Run it from the backend folder, with the virtual environment active:

    python -m app.db.export_training_data                 # writes training_data.csv
    python -m app.db.export_training_data --out data.csv

From Python, use TRAINING_QUERY with any SQLAlchemy connection, for example
pandas.read_sql(TRAINING_QUERY, connection). It only reads, nothing is changed.
"""

import argparse
import asyncio
import csv
from pathlib import Path

from sqlalchemy import text

from app.db.session import AsyncSessionLocal, engine

COLUMNS = (
    "id",
    "spot_id",
    "reservation_id",
    "latitude",
    "longitude",
    "price",
    "spot_type",
    "start_time",
    "end_time",
    "created_at",
    "cancelled_at",
    "status",
    "recorded_at",
)

TRAINING_QUERY = text(
    """
    SELECT p.id,
           p.spot_id,
           p.booking_id AS reservation_id,
           ST_Y(s.location::geometry) AS latitude,
           ST_X(s.location::geometry) AS longitude,
           s.price_per_hour AS price,
           s.spot_type,
           p.starts_at AS start_time,
           p.ends_at AS end_time,
           b.created_at,
           b.cancelled_at,
           p.status,
           p.recorded_at
    FROM parking_prediction_data AS p
    JOIN spots AS s ON s.id = p.spot_id
    LEFT JOIN bookings AS b ON b.id = p.booking_id
    WHERE s.deleted_at IS NULL
    ORDER BY p.id
    """
)


async def export(out: Path) -> int:
    async with AsyncSessionLocal() as session:
        result = await session.execute(TRAINING_QUERY)
        rows = result.all()
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(COLUMNS)
        for row in rows:
            writer.writerow("" if value is None else value for value in row)
    return len(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="Export the training table to CSV.")
    parser.add_argument(
        "--out", type=Path, default=Path("training_data.csv"), help="output file"
    )
    args = parser.parse_args()

    async def _main() -> None:
        try:
            count = await export(args.out)
        finally:
            await engine.dispose()
        print(f"Wrote {count} rows to {args.out}.")

    asyncio.run(_main())


if __name__ == "__main__":
    main()
