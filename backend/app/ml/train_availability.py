"""Train the parking-availability model from the database.

Run it from the backend folder, with the virtual environment active and the
database running, then restart the backend:

    python -m app.ml.train_availability

It reads parking_prediction_data (with its spot and booking) through
TRAINING_QUERY and never writes to the database. DATABASE_URL in .env alone decides
whether that is the local database or Supabase. The result is
app/ml/availability_model.joblib.

    python -m app.ml.train_availability --mock

trains on made-up data from memory and needs no database, so a demo on a server
works without mock spots in the shared database. A model of mock data is marked, and
the map says so. Its scores describe the simulation, not the real world.

The times when a booking was created and cancelled are not features: nobody knows
them for an hour in the future.
"""

import argparse
import asyncio
import datetime as dt
import logging
from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import brier_score_loss, roc_auc_score
from sqlalchemy import exists, select

from app.db.prediction_data import (
    MOCK_REFERENCE_PREFIX,
    MOCK_ROWS,
    generate_dataset,
    training_rows,
)
from app.db.training_spots import PLAN
from app.ml.features import (
    FEATURE_NAMES,
    hourly_shares,
    samples_from_rows,
    usable_rows,
)

logger = logging.getLogger(__name__)

MODEL_PATH = Path(__file__).with_name("availability_model.joblib")
MIN_HOURS = 300
TEST_SHARE = 0.2


def _fit(
    x: np.ndarray, y: np.ndarray, weight: np.ndarray
) -> HistGradientBoostingClassifier:
    # Small trees and big leaves: the history is short and noisy.
    return HistGradientBoostingClassifier(
        max_iter=150,
        learning_rate=0.05,
        max_leaf_nodes=12,
        min_samples_leaf=40,
        l2_regularization=5.0,
        random_state=42,
    ).fit(x, y, sample_weight=weight)


def _scores(x: np.ndarray, y: np.ndarray, weight: np.ndarray) -> dict[str, float]:
    """How well a model of the older hours predicts the newest ones.

    `auc` is 0.5 for guessing and 1 for perfect order. `brier` is the mean squared
    error of the likelihood, lower is better, and `baseline_brier` is what always
    answering the average would get.
    """
    split = int(len(y) * (1 - TEST_SHARE))
    if len(set(y[:split])) < 2 or len(set(y[split:])) < 2:
        return {}
    model = _fit(x[:split], y[:split], weight[:split])
    taken = model.predict_proba(x[split:])[:, 1]
    average = np.full(len(taken), np.average(y[:split], weights=weight[:split]))
    truth, minutes = y[split:], weight[split:]
    return {
        "auc": round(float(roc_auc_score(truth, taken, sample_weight=minutes)), 3),
        "brier": round(float(brier_score_loss(truth, taken, sample_weight=minutes)), 3),
        "baseline_brier": round(
            float(brier_score_loss(truth, average, sample_weight=minutes)), 3
        ),
    }


def train(rows: list[dict], is_mock: bool) -> dict:
    """Train on rows of TRAINING_QUERY and return everything a prediction needs."""
    features, labels, hours, weights = samples_from_rows(rows)
    if sum(weights) < MIN_HOURS or len(set(labels)) < 2:
        raise ValueError(
            f"Not enough data: {sum(weights):.0f} usable hours, at least {MIN_HOURS} "
            "with both free and taken spots are needed."
        )
    order = np.argsort([hour.timestamp() for hour in hours], kind="stable")
    x, y = np.array(features)[order], np.array(labels)[order]
    weight = np.array(weights)[order]
    return {
        "model": _fit(x, y, weight),
        "feature_names": FEATURE_NAMES,
        "spots": spot_summary(rows),
        "scores": _scores(x, y, weight),
        "samples": round(sum(weights)),
        "is_mock": is_mock,
        "trained_at": dt.datetime.now(dt.UTC),
    }


def spot_summary(rows: list[dict]) -> list[dict]:
    """Each spot once, with how many hours of history it has per hour of the day.

    That count decides where and when the map has enough data to show a colour.
    """
    spots: dict[int, dict] = {}
    for row in usable_rows(rows):
        spot = spots.setdefault(row["spot_id"], {"hours": [0.0] * 24})
        spot["latitude"] = float(row["latitude"])
        spot["longitude"] = float(row["longitude"])
        spot["price"] = float(row["price"])
        spot["covered"] = row["spot_type"] == "covered"
        for slot, share in hourly_shares(row["start_time"], row["end_time"]):
            spot["hours"][slot.hour] += share
    return list(spots.values())


def mock_rows() -> list[dict]:
    now = dt.datetime.now(dt.UTC)
    return training_rows(generate_dataset(len(PLAN), MOCK_ROWS, now=now, days=365))


async def load_rows() -> tuple[list[dict], bool]:
    """The rows of the database, and whether it holds mock bookings."""
    from app.db.export_training_data import TRAINING_QUERY
    from app.db.session import AsyncSessionLocal, engine
    from app.models import Booking

    try:
        async with AsyncSessionLocal() as session:
            result = await session.execute(TRAINING_QUERY)
            rows = [dict(row) for row in result.mappings()]
            is_mock = await session.scalar(
                select(
                    exists().where(Booking.reference.startswith(MOCK_REFERENCE_PREFIX))
                )
            )
            return rows, bool(is_mock)
    finally:
        await engine.dispose()


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    parser = argparse.ArgumentParser(description="Train the availability model.")
    parser.add_argument("--out", type=Path, default=MODEL_PATH, help="model file")
    parser.add_argument(
        "--mock", action="store_true", help="train on made-up data, without a database"
    )
    args = parser.parse_args()

    rows, is_mock = (mock_rows(), True) if args.mock else asyncio.run(load_rows())
    try:
        bundle = train(rows, is_mock)
    except ValueError as error:
        raise SystemExit(str(error)) from None
    joblib.dump(bundle, args.out, compress=3)
    logger.info("Trained on %s hours from %s rows.", bundle["samples"], len(rows))
    logger.info("Scores on the newest hours: %s", bundle["scores"] or "n/a")
    if is_mock:
        logger.info("This is MOCK data: the scores say nothing about real parking.")
    logger.info("Saved %s. Restart the backend to use it.", args.out)


if __name__ == "__main__":
    main()
