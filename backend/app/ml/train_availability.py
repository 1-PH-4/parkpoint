"""Train the parking-availability model from the database.

Run it from the backend folder, with the virtual environment active and the
database running, then restart the backend:

    python -m app.ml.train_availability

It reads parking_prediction_data (with its spot and booking) through
TRAINING_QUERY and never writes to the database. DATABASE_URL in .env alone decides
whether that is the local database or Supabase. The result is
app/ml/availability_model.joblib.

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

from app.ml.features import (
    FEATURE_NAMES,
    hourly_slots,
    samples_from_rows,
    usable_rows,
)

logger = logging.getLogger(__name__)

MODEL_PATH = Path(__file__).with_name("availability_model.joblib")
MIN_SAMPLES = 300
TEST_SHARE = 0.2


def _fit(x: np.ndarray, y: np.ndarray) -> HistGradientBoostingClassifier:
    # Small trees and big leaves: the history is short and noisy.
    return HistGradientBoostingClassifier(
        max_iter=150,
        learning_rate=0.05,
        max_leaf_nodes=12,
        min_samples_leaf=40,
        l2_regularization=5.0,
        random_state=42,
    ).fit(x, y)


def _scores(x: np.ndarray, y: np.ndarray) -> dict[str, float]:
    """How well a model of the older hours predicts the newest ones.

    `auc` is 0.5 for guessing and 1 for perfect order. `brier` is the mean squared
    error of the likelihood, lower is better, and `baseline_brier` is what always
    answering the average would get.
    """
    split = int(len(y) * (1 - TEST_SHARE))
    if len(set(y[:split])) < 2 or len(set(y[split:])) < 2:
        return {}
    taken = _fit(x[:split], y[:split]).predict_proba(x[split:])[:, 1]
    average = np.full(len(taken), y[:split].mean())
    return {
        "auc": round(float(roc_auc_score(y[split:], taken)), 3),
        "brier": round(float(brier_score_loss(y[split:], taken)), 3),
        "baseline_brier": round(float(brier_score_loss(y[split:], average)), 3),
    }


def train(rows: list[dict]) -> dict:
    """Train on rows of TRAINING_QUERY and return everything a prediction needs."""
    features, labels, hours = samples_from_rows(rows)
    if len(labels) < MIN_SAMPLES or len(set(labels)) < 2:
        raise ValueError(
            f"Not enough data: {len(labels)} usable hours, at least {MIN_SAMPLES} "
            "with both free and taken spots are needed."
        )
    order = np.argsort([hour.timestamp() for hour in hours], kind="stable")
    x, y = np.array(features)[order], np.array(labels)[order]
    return {
        "model": _fit(x, y),
        "feature_names": FEATURE_NAMES,
        "spots": spot_summary(rows),
        "scores": _scores(x, y),
        "samples": len(y),
        "trained_at": dt.datetime.now(dt.UTC),
    }


def spot_summary(rows: list[dict]) -> list[dict]:
    """Each spot once, with how many hours of history it has per hour of the day.

    That count decides where and when the map has enough data to show a colour.
    """
    spots: dict[int, dict] = {}
    for row in usable_rows(rows):
        spot = spots.setdefault(row["spot_id"], {"hours": [0] * 24})
        spot["latitude"] = float(row["latitude"])
        spot["longitude"] = float(row["longitude"])
        spot["price"] = float(row["price"])
        spot["covered"] = row["spot_type"] == "covered"
        for slot in hourly_slots(row["start_time"], row["end_time"]):
            spot["hours"][slot.hour] += 1
    return list(spots.values())


async def load_rows() -> list[dict]:
    from app.db.export_training_data import TRAINING_QUERY
    from app.db.session import AsyncSessionLocal, engine

    try:
        async with AsyncSessionLocal() as session:
            result = await session.execute(TRAINING_QUERY)
            return [dict(row) for row in result.mappings()]
    finally:
        await engine.dispose()


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    parser = argparse.ArgumentParser(description="Train the availability model.")
    parser.add_argument("--out", type=Path, default=MODEL_PATH, help="model file")
    args = parser.parse_args()

    rows = asyncio.run(load_rows())
    try:
        bundle = train(rows)
    except ValueError as error:
        raise SystemExit(str(error)) from None
    joblib.dump(bundle, args.out, compress=3)
    logger.info("Trained on %s hours from %s rows.", bundle["samples"], len(rows))
    logger.info("Scores on the newest hours: %s", bundle["scores"] or "n/a")
    logger.info("Saved %s. Restart the backend to use it.", args.out)


if __name__ == "__main__":
    main()
