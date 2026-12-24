"""Predict how taken the ParkPoint spots are, for the Predikcia map layer.

It knows only the spots offered in ParkPoint. It says nothing about parking on the
street: with few bookings every spot is free, even where the street is full.

The model is asked only about real spots, the places it learned from. Their answers
are then spread into the neighbourhood with a bell curve: every cell of a fine grid
gets the average of the spots around it, the nearer the stronger. So the colours
flow into each other. A cell with too little history around it, at that time
of day, is left out, and the map stays uncoloured there.

Only the cells near a spot are ever computed, so the cost depends on the number of
spots and not on how far apart they are: the grid covers the whole country.
"""

import datetime as dt
import math

import numpy as np

from app.ml.features import KOSICE, feature_vector

# Longitude, latitude. Both are about 165 m in Slovakia.
CELL_SIZE = (0.00225, 0.0015)
SPREAD_M = 320  # width of the bell curve around a spot
REACH_M = 3 * SPREAD_M  # further away a spot has almost no weight
HOUR_REACH = 2  # history from 2 hours before to 2 hours after counts
MIN_HOURS = 8  # less history than this gives no colour
FULL_HOURS = 90  # this much gives full confidence
# More history of one spot does not make its neighbourhood bigger. Without the limit a
# spot with a year of history would colour a kilometre around it with full confidence.
MAX_SPOT_HOURS = 120
METERS_PER_DEGREE = 111_320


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
    history = np.minimum(history[:, clock].sum(axis=1), MAX_SPOT_HOURS)
    features = [
        feature_vector(
            spot["latitude"], spot["longitude"], spot["price"], spot["covered"], local
        )
        for spot in spots
    ]
    taken = bundle["model"].predict_proba(np.array(features))[:, 1]

    # The cells around every spot, an array of spots × rows × columns.
    meters_lat = METERS_PER_DEGREE
    meters_lon = METERS_PER_DEGREE * np.cos(np.radians(lat))[:, None, None]
    reach_columns = math.ceil(REACH_M / (CELL_SIZE[0] * meters_lon.min()))
    reach_rows = math.ceil(REACH_M / (CELL_SIZE[1] * meters_lat))
    columns = np.rint(lon / CELL_SIZE[0])[:, None, None] + np.arange(
        -reach_columns, reach_columns + 1
    )
    rows = (
        np.rint(lat / CELL_SIZE[1])[:, None, None]
        + np.arange(-reach_rows, reach_rows + 1)[:, None]
    )
    columns, rows = np.broadcast_arrays(columns, rows)
    dx = (columns * CELL_SIZE[0] - lon[:, None, None]) * meters_lon
    dy = (rows * CELL_SIZE[1] - lat[:, None, None]) * meters_lat
    weight = np.exp(-(dx**2 + dy**2) / (2 * SPREAD_M**2)) * history[:, None, None]

    # Add up the spots that share a cell.
    cells, index = np.unique(
        np.stack([rows.ravel(), columns.ravel()], axis=1), axis=0, return_inverse=True
    )
    index = index.ravel()
    support = np.bincount(index, weights=weight.ravel())
    total = np.bincount(index, weights=(weight * taken[:, None, None]).ravel())
    enough = support >= MIN_HOURS
    share = total[enough] / support[enough]
    # From 0 at the limit, so a blob fades out instead of ending with an edge.
    confidence = np.clip((support[enough] - MIN_HOURS) / (FULL_HOURS - MIN_HOURS), 0, 1)

    return [
        {
            "position": [
                round(float(column) * CELL_SIZE[0], 5),
                round(float(row) * CELL_SIZE[1], 5),
            ],
            "taken": round(float(t), 3),
            "confidence": round(float(c), 3),
        }
        for (row, column), t, c in zip(cells[enough], share, confidence, strict=True)
    ]
