"""Tests of the availability prediction: days off, features, training, the heat
cells and GET /api/predictions/availability. They use the mock data of
app/db/prediction_data.py and need no database."""

import datetime as dt

import pytest
from fastapi.testclient import TestClient

from app.db.prediction_data import generate_dataset
from app.main import app
from app.ml.features import (
    FEATURE_NAMES,
    KOSICE,
    feature_vector,
    hourly_slots,
    samples_from_rows,
)
from app.ml.holidays import easter_sunday, is_bridge_day, is_day_off, is_holiday
from app.ml.predict_availability import heat_cells
from app.ml.train_availability import train
from app.services.availability_prediction import load_model

NOW = dt.datetime(2026, 12, 20, 12, tzinfo=dt.UTC)
CENTRE = (21.2582, 48.7203)
URL = "/api/predictions/availability"


def kosice(year: int, month: int, day: int, hour: int) -> dt.datetime:
    return dt.datetime(year, month, day, hour, tzinfo=KOSICE)


@pytest.fixture(scope="module")
def rows() -> list[dict]:
    data = generate_dataset(40, 10000, now=NOW, days=365, seed=42)
    spots = {spot.key: spot for spot in data.spots}
    bookings = {booking.key: booking for booking in data.bookings}
    return [
        {
            "spot_id": row.spot_key,
            "latitude": spots[row.spot_key].latitude,
            "longitude": spots[row.spot_key].longitude,
            "price": spots[row.spot_key].price,
            "spot_type": spots[row.spot_key].spot_type,
            "start_time": row.starts_at,
            "end_time": row.ends_at,
            "status": row.status,
            "cancelled_at": bookings[row.booking_key].cancelled_at
            if row.booking_key
            else None,
        }
        for row in data.rows
    ]


@pytest.fixture(scope="module")
def bundle(rows) -> dict:
    return train(rows)


@pytest.fixture
def client(bundle):
    with TestClient(app) as test_client:
        app.state.availability_model = bundle
        yield test_client
    app.state.availability_model = None


def centre_taken(bundle: dict, when: dt.datetime) -> float:
    """The likelihood in the cell nearest to the main street."""
    return min(
        heat_cells(bundle, when),
        key=lambda c: (
            abs(c["position"][0] - CENTRE[0]) + abs(c["position"][1] - CENTRE[1])
        ),
    )["taken"]


def test_days_off_follow_the_law():
    assert easter_sunday(2026) == dt.date(2026, 4, 5)
    assert easter_sunday(2027) == dt.date(2027, 3, 28)
    for day in ((2026, 4, 3), (2026, 4, 6), (2026, 12, 24), (2027, 1, 6)):
        assert is_holiday(dt.date(*day))
    # Still public holidays, but people work on them.
    for day in ((2026, 9, 1), (2026, 10, 28), (2026, 11, 17), (2027, 11, 17)):
        assert not is_day_off(dt.date(*day))
    # Working days in 2026 only.
    for month, day in ((5, 8), (9, 15)):
        assert not is_day_off(dt.date(2026, month, day))
        assert is_day_off(dt.date(2027, month, day))


def test_bridge_days():
    assert is_bridge_day(dt.date(2026, 1, 2))  # Friday after New Year
    assert is_bridge_day(dt.date(2026, 1, 5))  # Monday before Epiphany
    assert not is_bridge_day(dt.date(2026, 1, 1))
    assert not is_bridge_day(dt.date(2026, 12, 21))


def test_features_describe_the_day():
    def at(*when) -> dict:
        vector = feature_vector(48.72, 21.26, 1.2, True, kosice(*when))
        return dict(zip(FEATURE_NAMES, vector, strict=True))

    monday = at(2026, 12, 14, 10)
    assert (monday["weekday"], monday["is_day_off"], monday["hour"]) == (0, 0, 10)
    christmas = at(2026, 12, 25, 10)  # a Friday, read as a Sunday
    assert (christmas["weekday"], christmas["is_holiday"]) == (6, 1)
    assert at(2026, 12, 23, 10)["is_before_day_off"] == 1
    assert at(2026, 12, 14, 10)["is_after_day_off"] == 1


def test_hourly_slots_use_kosice_time_and_survive_the_clock_change():
    start = dt.datetime(2026, 12, 21, 7, 30, tzinfo=dt.UTC)  # 08:30 in Košice
    slots = list(hourly_slots(start, start + dt.timedelta(hours=2)))
    assert [slot.hour for slot in slots] == [8, 9, 10]
    autumn = dt.datetime(2026, 10, 24, 23, tzinfo=dt.UTC)  # 01:00, a 25-hour day
    slots = list(hourly_slots(autumn, autumn + dt.timedelta(hours=4)))
    assert [slot.hour for slot in slots] == [1, 2, 2, 3]


def test_cancelled_and_switched_off_rows_are_not_learned(rows):
    row = next(r for r in rows if r["status"] == "reserved" and not r["cancelled_at"])
    assert samples_from_rows([row])[1] == [1]
    assert samples_from_rows([{**row, "cancelled_at": NOW}])[1] == []
    assert samples_from_rows([{**row, "status": "blocked"}])[1] == []


def test_model_beats_guessing_on_the_newest_hours(bundle):
    scores = bundle["scores"]
    assert scores["auc"] > 0.68
    assert scores["brier"] < scores["baseline_brier"] - 0.02


def test_too_little_data_is_refused(rows):
    with pytest.raises(ValueError, match="Not enough data"):
        train(rows[:5])


def test_centre_is_busy_at_work_time_and_calmer_on_days_off(bundle):
    workday = centre_taken(bundle, kosice(2026, 12, 14, 10))
    assert workday > centre_taken(bundle, kosice(2026, 12, 19, 10)) + 0.1  # Saturday
    assert workday > centre_taken(bundle, kosice(2026, 12, 25, 10)) + 0.1  # Christmas
    assert workday > centre_taken(bundle, kosice(2026, 12, 14, 5)) + 0.15  # night


def test_cells_exist_only_where_and_when_there_is_data(bundle):
    when = kosice(2026, 12, 14, 10)
    spot = bundle["spots"][0]
    quiet = {**bundle, "spots": [{**spot, "hours": [1] * 24}]}
    assert heat_cells(quiet, when) == []
    assert heat_cells({**bundle, "spots": []}, when) == []
    # Plenty of history, but only from the evening.
    evening = {**bundle, "spots": [{**spot, "hours": [0] * 18 + [30] * 6}]}
    assert heat_cells(evening, when) == []
    cells = heat_cells(evening, kosice(2026, 12, 14, 20))
    assert cells
    # The blob fades to nothing at its edge.
    assert max(c["confidence"] for c in cells) == 1
    assert min(c["confidence"] for c in cells) < 0.35


def test_endpoint_returns_the_agreed_shape(client):
    response = client.get(URL, params={"at": "2026-12-25T09:00:00Z"})
    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"at", "is_day_off", "cell_size", "trained_at", "cells"}
    assert body["at"] == "2026-12-25T10:00:00+01:00"
    assert body["is_day_off"] is True
    for cell in body["cells"]:
        longitude, latitude = cell["position"]
        assert 21.1 < longitude < 21.4 and 48.6 < latitude < 48.9
        assert 0 <= cell["taken"] <= 1 and 0 <= cell["confidence"] <= 1
    assert client.get(URL).status_code == 200  # now


@pytest.mark.parametrize("at", ["2026-12-25T10:00:00", "1999-01-01T10:00:00Z", "x"])
def test_endpoint_refuses_a_bad_time(client, at):
    assert client.get(URL, params={"at": at}).status_code == 422


def test_endpoint_without_a_model_says_so(client):
    app.state.availability_model = None
    assert client.get(URL).status_code == 503


def test_a_missing_or_broken_model_file_does_not_stop_the_app(tmp_path):
    assert load_model(tmp_path / "none.joblib") is None
    broken = tmp_path / "broken.joblib"
    broken.write_bytes(b"not a model")
    assert load_model(broken) is None
