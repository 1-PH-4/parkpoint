"""Tests of the availability prediction: days off, features, training, the heat
cells and GET /api/predictions/availability. They use the mock data of
app/db/prediction_data.py and need no database."""

import datetime as dt
import tracemalloc

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.db import seed_prediction
from app.db.prediction_data import MOCK_ROWS, generate_dataset, training_rows
from app.db.training_spots import AREAS, PLAN
from app.main import app
from app.ml.features import (
    FEATURE_NAMES,
    KOSICE,
    SLOVAKIA_LAT,
    SLOVAKIA_LON,
    feature_vector,
    hourly_shares,
    in_slovakia,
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
    return training_rows(generate_dataset(len(PLAN), MOCK_ROWS, now=NOW, days=365))


@pytest.fixture(scope="module")
def bundle(rows) -> dict:
    return train(rows, is_mock=True)


@pytest.fixture
def client(bundle):
    with TestClient(app) as test_client:
        app.state.availability_model = bundle
        yield test_client
    app.state.availability_model = None


def nearest_cell(bundle: dict, when: dt.datetime, position: tuple) -> dict:
    return min(
        heat_cells(bundle, when),
        key=lambda c: (
            abs(c["position"][0] - position[0]) + abs(c["position"][1] - position[1])
        ),
    )


def centre_taken(bundle: dict, when: dt.datetime) -> float:
    """The likelihood in the cell nearest to the main street of Košice."""
    return nearest_cell(bundle, when, CENTRE)["taken"]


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


def test_hourly_shares_use_kosice_time_and_survive_the_clock_change():
    start = dt.datetime(2026, 12, 21, 7, 30, tzinfo=dt.UTC)  # 08:30 in Košice
    shares = list(hourly_shares(start, start + dt.timedelta(hours=2)))
    assert [(slot.hour, share) for slot, share in shares] == [
        (8, 0.5),
        (9, 1),
        (10, 0.5),
    ]
    autumn = dt.datetime(2026, 10, 24, 23, tzinfo=dt.UTC)  # 01:00, a 25-hour day
    shares = list(hourly_shares(autumn, autumn + dt.timedelta(hours=4)))
    assert [(slot.hour, share) for slot, share in shares] == [
        (1, 1),
        (2, 1),
        (2, 1),
        (3, 1),
    ]


def split_hours(rows: list[dict], minutes: int) -> list[dict]:
    """The same history written in shorter pieces."""
    piece = dt.timedelta(minutes=minutes)
    return [
        {
            **row,
            "start_time": row["start_time"] + n * piece,
            "end_time": row["start_time"] + (n + 1) * piece,
        }
        for row in rows
        for n in range((row["end_time"] - row["start_time"]) // piece)
    ]


def test_an_hour_counts_the_same_in_one_piece_and_in_six(rows, bundle):
    """Else a busy hour cut into short bookings would count six times."""
    pieces = train(split_hours(rows, 10), is_mock=True)
    assert pieces["samples"] == bundle["samples"]
    for spot, other in zip(bundle["spots"], pieces["spots"], strict=True):
        assert other["hours"] == pytest.approx(spot["hours"])


def test_ten_taken_minutes_weigh_ten_minutes(rows):
    row = next(r for r in rows if r["status"] == "reserved" and not r["cancelled_at"])
    start = row["start_time"]
    short = {**row, "end_time": start + dt.timedelta(minutes=10)}
    free = {
        **row,
        "status": "available",
        "start_time": start + dt.timedelta(minutes=10),
    }
    _, labels, _, weights = samples_from_rows([short, free])
    assert labels == [1, 0]
    assert weights == pytest.approx([1 / 6, 5 / 6])


def test_cancelled_and_switched_off_rows_are_not_learned(rows):
    row = next(r for r in rows if r["status"] == "reserved" and not r["cancelled_at"])
    assert samples_from_rows([row])[1] == [1]
    assert samples_from_rows([{**row, "cancelled_at": NOW}])[1] == []
    assert samples_from_rows([{**row, "status": "blocked"}])[1] == []


def test_spots_abroad_are_not_learned(rows):
    vienna = [
        {**row, "spot_id": -1, "latitude": 48.208, "longitude": 16.373} for row in rows
    ]
    assert samples_from_rows(vienna) == ([], [], [], [])
    spots = train(rows + vienna, is_mock=True)["spots"]
    assert len(spots) == len(PLAN)
    assert all(in_slovakia(spot["latitude"], spot["longitude"]) for spot in spots)


@pytest.mark.parametrize(
    "city", ["Bratislava", "Trnava", "Nitra", "Trenčín", "Žilina", "Prešov"]
)
def test_the_whole_country_is_covered(bundle, city):
    """Every city gets its own blobs, busy at work and calm at night."""
    centre = next(area for area in AREAS if area.city == city)
    position = (centre.longitude, centre.latitude)
    cell = nearest_cell(bundle, kosice(2026, 12, 14, 10), position)
    assert abs(cell["position"][0] - position[0]) < 0.01
    assert abs(cell["position"][1] - position[1]) < 0.01


def test_far_spots_cost_no_memory(bundle):
    """The grid once covered the box around all spots: one spot in Bratislava made a
    single request take 1 GB."""
    spot = bundle["spots"][0]
    corners = [
        {**spot, "latitude": lat, "longitude": lon}
        for lat in SLOVAKIA_LAT
        for lon in SLOVAKIA_LON
    ]
    tracemalloc.start()
    cells = heat_cells({**bundle, "spots": corners}, kosice(2026, 12, 14, 10))
    peak = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    assert cells
    assert peak < 5_000_000


def test_a_long_history_does_not_make_a_blob_bigger(bundle):
    when = kosice(2026, 12, 14, 10)

    def cells(hours: int) -> int:
        spot = {**bundle["spots"][0], "hours": [hours] * 24}
        return len(heat_cells({**bundle, "spots": [spot]}, when))

    assert cells(24) == cells(365)


def test_without_bookings_every_spot_is_simply_free(rows):
    """The layer is about ParkPoint spots, so an unused ParkPoint is all free."""
    free = [row for row in rows if row["status"] == "available"]
    taken = next(row for row in rows if row["status"] == "reserved")
    quiet = train([*free, {**taken, "cancelled_at": None}], is_mock=False)
    cells = heat_cells(quiet, kosice(2026, 12, 14, 10))
    assert cells
    assert all(cell["taken"] < 0.05 for cell in cells)


@pytest.mark.anyio
async def test_mock_seed_refuses_a_shared_database(monkeypatch, capsys):
    url = "postgresql+asyncpg://user:secret@db.example.supabase.co:5432/postgres"
    monkeypatch.setattr(settings, "DATABASE_URL", url)
    with pytest.raises(SystemExit):
        await seed_prediction.run(spots=2, rows=20, days=30, seed=1, dry_run=False)
    output = capsys.readouterr().out
    assert "nothing was changed" in output
    assert "secret" not in output


def test_model_beats_guessing_on_the_newest_hours(bundle):
    scores = bundle["scores"]
    assert scores["auc"] > 0.68
    assert scores["brier"] < scores["baseline_brier"] - 0.02


def test_too_little_data_is_refused(rows):
    with pytest.raises(ValueError, match="Not enough data"):
        train(rows[:5], is_mock=True)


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
    assert set(body) == {
        "at",
        "is_day_off",
        "cell_size",
        "trained_at",
        "is_mock",
        "cells",
    }
    assert body["is_mock"] is True
    assert body["at"] == "2026-12-25T10:00:00+01:00"
    assert body["is_day_off"] is True
    for cell in body["cells"]:
        longitude, latitude = cell["position"]
        assert in_slovakia(latitude, longitude)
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
