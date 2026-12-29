import asyncio
from datetime import datetime

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_vehicle_repository
from app.main import app
from app.repositories.vehicles import MemoryVehicleRepository
from app.schemas.reservation import LOCAL_TIMEZONE


def vehicle(plate: str = "KE 123 AB", **changes) -> dict:
    return {
        "brand": "Škoda",
        "model": "Octavia",
        "plate": plate,
        "color": "Sivá",
        "year": 2019,
        "photo": None,
    } | changes


@pytest.fixture(params=["memory", "sql"], ids=["memory", "sql"])
def client(request, monkeypatch):
    """The vehicles API on an empty memory repository, or with DATA_SOURCE=db on the test database."""
    if request.param == "memory":
        repository = MemoryVehicleRepository()
        app.dependency_overrides[get_vehicle_repository] = lambda: repository
    else:
        from app.tests.sql_helpers import load_test_data, use_db_mode

        url = request.getfixturevalue("sql_database_url")
        asyncio.run(load_test_data(url))  # users, no vehicles
        use_db_mode(monkeypatch, url)
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_vehicle_repository, None)


def test_mock_mode_starts_with_the_frontend_mock_vehicles() -> None:
    with TestClient(app) as test_client:
        response = test_client.get("/api/vehicles")

    assert response.status_code == 200
    assert response.json()[0] == {
        "id": 1,
        "brand": "Lamborghini",
        "model": "Huracán",
        "name": "Lamborghini Huracán",
        "plate": "KE 456 CD",
        "color": "Modrá",
        "year": 2016,
        "photo": "/mock-images/car-lamborghini-huracan.jpg",
        "is_default": True,
    }
    assert [item["plate"] for item in response.json()] == ["KE 456 CD", "BA 123 AB"]


def test_first_vehicle_is_the_default_and_the_plate_is_normalized(client) -> None:
    first = client.post("/api/vehicles", json=vehicle(" ke123ab ", color="  "))
    second = client.post("/api/vehicles", json=vehicle("BA 456 CD", brand=" Kia ", model="Ceed"))
    listed = client.get("/api/vehicles")

    assert first.status_code == 201
    assert first.json() | {"id": 0} == {
        "id": 0,
        "brand": "Škoda",
        "model": "Octavia",
        "name": "Škoda Octavia",
        "plate": "KE 123 AB",
        "color": "",
        "year": 2019,
        "photo": None,
        "is_default": True,
    }
    assert second.status_code == 201
    assert second.json()["is_default"] is False
    assert second.json()["name"] == "Kia Ceed"
    assert [item["plate"] for item in listed.json()] == ["KE 123 AB", "BA 456 CD"]


@pytest.mark.parametrize(
    "payload",
    [
        vehicle("KE 12 AB"),
        vehicle("KE 123 AB1"),
        vehicle(brand="   "),
        vehicle(model=""),
        vehicle(year=1949),
        vehicle(year=datetime.now(LOCAL_TIMEZONE).year + 1),
        vehicle(card_gradient="ocean"),
        {"brand": "Škoda", "model": "Octavia", "plate": "KE 123 AB"},
    ],
    ids=["short-plate", "long-plate", "blank-brand", "empty-model", "too-old", "future-year",
         "card-gradient", "no-year"],
)
def test_invalid_vehicle_is_refused(client, payload) -> None:
    response = client.post("/api/vehicles", json=payload)

    assert response.status_code == 422
    assert client.get("/api/vehicles").json() == []


def test_a_plate_appears_once(client) -> None:
    client.post("/api/vehicles", json=vehicle("KE 123 AB"))
    other = client.post("/api/vehicles", json=vehicle("BA 456 CD")).json()

    duplicate = client.post("/api/vehicles", json=vehicle("ke 123ab"))
    taken_by_edit = client.put(f"/api/vehicles/{other['id']}", json=vehicle("KE 123 AB"))
    own_plate = client.put(f"/api/vehicles/{other['id']}", json=vehicle("BA 456 CD", year=2020))

    assert duplicate.status_code == 409
    assert taken_by_edit.status_code == 409
    assert own_plate.status_code == 200
    assert own_plate.json()["year"] == 2020


def test_edit_changes_the_fields_but_not_the_default(client) -> None:
    created = client.post("/api/vehicles", json=vehicle()).json()

    edited = client.put(
        f"/api/vehicles/{created['id']}",
        json=vehicle("KE 999 ZZ", brand="Tesla", model="Model 3", color="", photo="data:image/jpeg;base64,AA=="),
    )
    missing = client.put("/api/vehicles/999", json=vehicle("KE 111 AA"))

    assert edited.status_code == 200
    assert edited.json() == created | {
        "brand": "Tesla",
        "model": "Model 3",
        "name": "Tesla Model 3",
        "plate": "KE 999 ZZ",
        "color": "",
        "photo": "data:image/jpeg;base64,AA==",
    }
    assert missing.status_code == 404


def test_set_default_moves_it_and_returns_the_list(client) -> None:
    first = client.post("/api/vehicles", json=vehicle("KE 111 AA")).json()
    second = client.post("/api/vehicles", json=vehicle("KE 222 BB")).json()

    response = client.put(f"/api/vehicles/{second['id']}/default")
    missing = client.put("/api/vehicles/999/default")

    assert response.status_code == 200
    assert [(item["id"], item["is_default"]) for item in response.json()] == [
        (second["id"], True),
        (first["id"], False),
    ]
    assert client.get("/api/vehicles").json() == response.json()
    assert missing.status_code == 404


def test_deleting_the_default_makes_the_lowest_id_the_default(client) -> None:
    first = client.post("/api/vehicles", json=vehicle("KE 111 AA")).json()
    second = client.post("/api/vehicles", json=vehicle("KE 222 BB")).json()
    third = client.post("/api/vehicles", json=vehicle("KE 333 CC")).json()
    client.put(f"/api/vehicles/{third['id']}/default")

    deleted = client.delete(f"/api/vehicles/{third['id']}")
    after_default = client.get("/api/vehicles").json()
    client.delete(f"/api/vehicles/{second['id']}")
    after_other = client.get("/api/vehicles").json()
    missing = client.delete(f"/api/vehicles/{third['id']}")
    client.delete(f"/api/vehicles/{first['id']}")

    assert deleted.status_code == 204
    assert [(item["id"], item["is_default"]) for item in after_default] == [
        (first["id"], True),
        (second["id"], False),
    ]
    assert [(item["id"], item["is_default"]) for item in after_other] == [(first["id"], True)]
    assert missing.status_code == 404
    assert client.get("/api/vehicles").json() == []


def test_deleting_a_vehicle_keeps_the_reservation_copy(monkeypatch, sql_database_url) -> None:
    from app.tests.sql_helpers import create_test_engine, load_test_data, use_db_mode

    asyncio.run(load_test_data(sql_database_url))
    use_db_mode(monkeypatch, sql_database_url)

    async def run(statement: str, **params):
        engine = create_test_engine(sql_database_url)
        try:
            async with AsyncSession(engine) as session, session.begin():
                result = await session.execute(text(statement), params)
                return result.all() if result.returns_rows else None
        finally:
            await engine.dispose()

    with TestClient(app) as test_client:
        created = test_client.post("/api/vehicles", json=vehicle("KE 123 AB")).json()
        booking_id = asyncio.run(run("SELECT min(id) FROM bookings"))[0][0]
        asyncio.run(
            run(
                "UPDATE bookings SET vehicle_id = :vehicle, vehicle_name = 'Škoda Octavia',"
                " vehicle_plate = 'KE 123 AB' WHERE id = :booking",
                vehicle=created["id"],
                booking=booking_id,
            )
        )
        deleted = test_client.delete(f"/api/vehicles/{created['id']}")

    booking = asyncio.run(
        run(
            "SELECT vehicle_id, vehicle_name, vehicle_plate FROM bookings WHERE id = :booking",
            booking=booking_id,
        )
    )
    assert deleted.status_code == 204
    assert booking == [(None, "Škoda Octavia", "KE 123 AB")]
