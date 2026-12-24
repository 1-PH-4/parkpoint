import logging
from datetime import UTC, datetime, timedelta
from pathlib import Path

from app.ml.features import FEATURE_NAMES, KOSICE
from app.ml.holidays import is_day_off
from app.ml.predict_availability import CELL_SIZE, heat_cells
from app.schemas.prediction import AvailabilityPrediction

logger = logging.getLogger(__name__)

MODEL_PATH = Path(__file__).parents[1] / "ml" / "availability_model.joblib"
MAX_DISTANCE = timedelta(days=366)


class PredictionTimeError(ValueError):
    """The requested time has no timezone or is too far away."""


def load_model(path: Path = MODEL_PATH) -> dict | None:
    """The trained model, or None when it is missing or cannot be used.

    The rest of the app must start without it, so problems are only logged.
    """
    if not path.exists():
        logger.warning("No availability model, run python -m app.ml.train_availability")
        return None
    try:
        import joblib

        bundle = joblib.load(path)
        if bundle["feature_names"] != FEATURE_NAMES:
            raise ValueError("it was trained with other features")
    except Exception:
        logger.exception("The availability model cannot be used, train it again")
        return None
    return bundle


def predict_availability(
    bundle: dict, at: datetime | None, now: datetime | None = None
) -> AvailabilityPrediction:
    now = now or datetime.now(UTC)
    at = at or now
    if at.tzinfo is None:
        raise PredictionTimeError("at must include a timezone offset")
    if abs(at - now) > MAX_DISTANCE:
        raise PredictionTimeError("at must be within a year from now")
    local = at.astimezone(KOSICE)
    return AvailabilityPrediction(
        at=local,
        is_day_off=is_day_off(local.date()),
        cell_size=CELL_SIZE,
        trained_at=bundle["trained_at"].astimezone(KOSICE),
        # A model from before the mark was trained on mock data.
        is_mock=bundle.get("is_mock", True),
        cells=heat_cells(bundle, local),
    )
