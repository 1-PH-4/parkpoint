"""Predict how busy parking is around the city, for the Predikcia map layer.

The model is asked only about real spots, the places it learned from. Their answers
are then spread into the neighbourhood with a bell curve: every cell of a fine grid
gets the average of the spots around it, the nearer the stronger. So the colours
flow into each other. A cell with too little history around it, at that time
of day, is left out, and the map stays uncoloured there.
"""

import datetime as dt
import math

import numpy as np

from app.ml.features import KOSICE, feature_vector

# Longitude, latitude. Both are about 165 m in Košice.
CELL_SIZE = (0.00225, 0.0015)
SPREAD_M = 320  # width of the bell curve around a spot
REACH_M = 3 * SPREAD_M
HOUR_REACH = 2  # history from 2 hours before to 2 hours after counts
MIN_HOURS = 8  # less history than this gives no colour
FULL_HOURS = 90  # this much gives full confidence
METERS_PER_DEGREE = 111_320


def _axis(values: np.ndarray, step: float, reach: float) -> np.ndarray:
    """Multiples of `step` from below the smallest value to above the largest."""
    first = math.floor((values.min() - reach) / step)
    last = math.ceil((values.max() + reach) / step)
    return np.arange(first, last + 1) * step


def heat_cells(bundle: dict, when: dt.datetime) -> list[dict]:
    """Cells with a likelihood at the given time (any timezone).

    `taken` goes from 0 (usually free) to 1 (usually taken), `confidence` from 0 to
    1 says how much history is behind it.
    """
    spots = bundle["spots"]
    if not spots:
        return []
    local = when.astimezone(KOSICE)
    lat = np.array([spot["latitude"] for spot in spots])
    lon = np.array([spot["longitude"] for spot in spots])
    clock = [(local.hour + n) % 24 for n in range(-HOUR_REACH, HOUR_REACH + 1)]
    history = np.array([spot["hours"] for spot in spots], dtype=float)
    history = history[:, clock].sum(axis=1)
    features = [
        feature_vector(
            spot["latitude"], spot["longitude"], spot["price"], spot["covered"], local
        )
        for spot in spots
    ]
    taken = bundle["model"].predict_proba(np.array(features))[:, 1]

    lon_scale = METERS_PER_DEGREE * math.cos(math.radians(lat.mean()))
    grid_lon, grid_lat = np.meshgrid(
        _axis(lon, CELL_SIZE[0], REACH_M / lon_scale),
        _axis(lat, CELL_SIZE[1], REACH_M / METERS_PER_DEGREE),
    )
    dx = (grid_lon[..., None] - lon) * lon_scale
    dy = (grid_lat[..., None] - lat) * METERS_PER_DEGREE
    weight = np.exp(-(dx**2 + dy**2) / (2 * SPREAD_M**2)) * history
    support = weight.sum(axis=-1)
    enough = support >= MIN_HOURS
    share = (weight @ taken)[enough] / support[enough]
    # From 0 at the limit, so a blob fades out instead of ending with an edge.
    confidence = np.clip((support[enough] - MIN_HOURS) / (FULL_HOURS - MIN_HOURS), 0, 1)

    return [
        {
            "position": [round(float(x), 5), round(float(y), 5)],
            "taken": round(float(t), 3),
            "confidence": round(float(c), 3),
        }
        for x, y, t, c in zip(
            grid_lon[enough], grid_lat[enough], share, confidence, strict=True
        )
    ]
