"""Turn a spot and a time into the numbers the availability model learns from.

The same function builds the features for training and for prediction, so the two
can never drift apart. Times are read in Košice time, because people park by the
clock on the wall and by Slovak days off, not by UTC.
"""

import datetime as dt
import math
from collections.abc import Iterable, Iterator
from zoneinfo import ZoneInfo

from app.ml.holidays import is_bridge_day, is_day_off, is_holiday

KOSICE = ZoneInfo("Europe/Bratislava")
# A box around Slovakia. It keeps out mistyped positions; days off and the clock are
# Slovak, so a spot far abroad would only disturb the model.
SLOVAKIA_LAT = (47.73, 49.62)
SLOVAKIA_LON = (16.83, 22.57)
ONE_DAY = dt.timedelta(days=1)
ONE_HOUR = dt.timedelta(hours=1)

FEATURE_NAMES = (
    "latitude",
    "longitude",
    "price",
    "covered",
    "hour",
    "hour_sin",
    "hour_cos",
    "weekday",
    "is_day_off",
    "is_holiday",
    "is_bridge_day",
    "is_before_day_off",
    "is_after_day_off",
)

# Only these two states say how busy a spot is. A blocked or inactive interval is
# a decision of the owner, not a sign of demand.
LABELS = {"available": 0, "reserved": 1}
MAX_SLOTS_PER_ROW = 48
SUNDAY = 6


def time_features(local: dt.datetime) -> list[float]:
    """Features of one Košice hour, the same for every spot."""
    day = local.date()
    holiday = is_holiday(day)
    angle = 2 * math.pi * local.hour / 24
    return [
        float(local.hour),
        math.sin(angle),  # as a circle, so that 23:00 is next to 00:00
        math.cos(angle),
        # A year has only about ten holidays on a workday, too few to learn from.
        # Read as a Sunday, a holiday starts from what the model knows of Sundays.
        float(SUNDAY if holiday else day.weekday()),
        float(is_day_off(day)),
        float(holiday),
        float(is_bridge_day(day)),
        float(is_day_off(day + ONE_DAY)),
        float(is_day_off(day - ONE_DAY)),
    ]


def feature_vector(
    latitude: float,
    longitude: float,
    price: float,
    covered: bool,
    local: dt.datetime,
) -> list[float]:
    """Features of one spot at one Košice hour, in the order of FEATURE_NAMES."""
    return [latitude, longitude, price, float(covered), *time_features(local)]


def hourly_shares(
    start: dt.datetime, end: dt.datetime
) -> Iterator[tuple[dt.datetime, float]]:
    """Each Košice hour that an interval touches, at most MAX_SLOTS_PER_ROW, and how
    much of that hour it covers, from 0 to 1."""
    # Step in UTC: the clock change must not skip or repeat an hour.
    slot = start.astimezone(dt.UTC).replace(minute=0, second=0, microsecond=0)
    for _ in range(MAX_SLOTS_PER_ROW):
        if slot >= end:
            return
        covered = min(end, slot + ONE_HOUR) - max(start, slot)
        yield slot.astimezone(KOSICE), covered / ONE_HOUR
        slot += ONE_HOUR


def in_slovakia(latitude: float, longitude: float) -> bool:
    return (
        SLOVAKIA_LAT[0] <= latitude <= SLOVAKIA_LAT[1]
        and SLOVAKIA_LON[0] <= longitude <= SLOVAKIA_LON[1]
    )


def usable_rows(rows: Iterable[dict]) -> Iterator[dict]:
    """Rows of spots in Slovakia that say whether the spot was really free or taken.

    A cancelled booking leaves two rows, "reserved" and later "available". The
    first one did not come true, so it is left out.
    """
    for row in rows:
        if row["status"] not in LABELS:
            continue
        if row["status"] == "reserved" and row.get("cancelled_at") is not None:
            continue
        if not in_slovakia(float(row["latitude"]), float(row["longitude"])):
            continue
        yield row


def samples_from_rows(
    rows: Iterable[dict],
) -> tuple[list[list[float]], list[int], list[dt.datetime], list[float]]:
    """Hourly samples from rows with the columns of TRAINING_QUERY.

    Returns the features, the labels (1 = taken), the hour of each sample, so the
    caller can split by time, and its weight: ten taken minutes count as ten minutes,
    not as a whole taken hour.
    """
    features: list[list[float]] = []
    labels: list[int] = []
    hours: list[dt.datetime] = []
    weights: list[float] = []
    for row in usable_rows(rows):
        spot = (
            float(row["latitude"]),
            float(row["longitude"]),
            float(row["price"]),
            row["spot_type"] == "covered",
        )
        for slot, share in hourly_shares(row["start_time"], row["end_time"]):
            features.append(feature_vector(*spot, slot))
            labels.append(LABELS[row["status"]])
            hours.append(slot)
            weights.append(share)
    return features, labels, hours, weights
