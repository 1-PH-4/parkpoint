import asyncio
from dataclasses import replace
from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.main import app
from app.mock.spots import MOCK_SPOTS
from app.repositories.spots import DEMO_CUSTOMER_ID, MemorySpotRepository
from app.schemas.reservation import ReservationCreate
from app.services.nearby_spots import is_spot_available
from app.services.reservations import (
    ReservationAlreadyCancelled,
    ReservationAttemptConflict,
    ReservationCancelTooLate,
    cancel_reservation,
    create_reservation,
)


def _payload() -> dict:
    return {
        "spot_id": 3,
        "starts_at": "2098-12-15T08:00:00+01:00",
        "ends_at": "2098-12-15T09:00:00+01:00",
        "vehicle_plate": "KE 123 AB",
        "attempt_id": "attempt-1",
    }


def test_backend_reservation_flow_releases_code_and_notifies_after_owner_edit() -> None:
    spot = replace(MOCK_SPOTS[2], confirmed_bookings=())
    repository = MemorySpotRepository(())
    asyncio.run(repository.save_owner_spot(spot))
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            created = client.post("/api/reservations", json=_payload())
            listed = client.get("/api/reservations")
            retried = client.post("/api/reservations", json=_payload())
            released_at = datetime.fromisoformat(_payload()["starts_at"]).astimezone(
                UTC,
            ) - timedelta(minutes=5)
            asyncio.run(repository.release_due_entry_codes(released_at))
            updated_spot = client.patch(
                f"/api/spots/{spot.id}",
                json={"entry_code": "9876"},
            )
            updated_reservation = client.get(
                f"/api/reservations/{created.json()['id']}",
            )
            notifications = client.get("/api/notifications")
            missing = client.get("/api/reservations/999")
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert created.status_code == 201
    assert created.json()["address"] == "Wuppertálska 8, Košice"
    assert created.json()["entry_code"] is None
    assert created.json()["amount"] == 0.9
    assert listed.status_code == 200
    assert listed.json()[0]["id"] == created.json()["id"]
    assert retried.status_code == 201
    assert retried.json()["id"] == created.json()["id"]
    assert updated_spot.status_code == 200
    assert updated_reservation.status_code == 200
    assert updated_reservation.json()["entry_code"] == "9876"
    assert notifications.status_code == 200
    assert {item["kind"] for item in notifications.json()} == {
        "code_released",
        "code_changed",
    }
    assert missing.status_code == 404


def test_reservation_route_returns_not_found_for_unknown_spot() -> None:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    payload = _payload()
    payload["spot_id"] = 999
    try:
        with TestClient(app) as client:
            response = client.post("/api/reservations", json=payload)
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert response.status_code == 404


@pytest.mark.anyio
async def test_late_mock_payment_releases_code_and_is_idempotent() -> None:
    spot = MOCK_SPOTS[4]
    repository = MemorySpotRepository((spot,))
    starts_at = datetime(2026, 12, 22, 18, tzinfo=UTC)
    payload = ReservationCreate(
        spot_id=spot.id,
        starts_at=starts_at,
        ends_at=starts_at + timedelta(hours=1),
        vehicle_plate="KE 123 AB",
        attempt_id="late-attempt",
    )
    payment_time = starts_at - timedelta(minutes=30)

    created = await create_reservation(repository, payload, now=payment_time)
    retried = await create_reservation(
        repository,
        payload,
        now=starts_at + timedelta(minutes=1),
    )

    assert created.entry_code == "6612"
    assert retried.id == created.id
    assert [item.kind for item in await repository.get_notifications(DEMO_CUSTOMER_ID)] == [
        "code_released",
    ]


@pytest.mark.anyio
async def test_reservation_attempt_id_cannot_be_reused_for_another_request() -> None:
    spot = MOCK_SPOTS[4]
    repository = MemorySpotRepository((spot,))
    starts_at = datetime(2026, 12, 22, 18, tzinfo=UTC)
    payload = ReservationCreate(
        spot_id=spot.id,
        starts_at=starts_at,
        ends_at=starts_at + timedelta(hours=1),
        vehicle_plate="KE 123 AB",
        attempt_id="same-attempt",
    )
    await create_reservation(
        repository,
        payload,
        now=starts_at - timedelta(hours=2),
    )

    different = payload.model_copy(update={"vehicle_plate": "KE 987 ZZ"})
    with pytest.raises(ReservationAttemptConflict):
        await create_reservation(
            repository,
            different,
            now=starts_at - timedelta(hours=1),
        )


def _late_payload(attempt_id: str) -> tuple[ReservationCreate, datetime]:
    starts_at = datetime(2026, 12, 22, 18, tzinfo=UTC)
    payload = ReservationCreate(
        spot_id=MOCK_SPOTS[4].id,
        starts_at=starts_at,
        ends_at=starts_at + timedelta(hours=1),
        vehicle_plate="KE 123 AB",
        attempt_id=attempt_id,
    )
    return payload, starts_at


@pytest.mark.anyio
async def test_cancel_before_deadline_frees_the_slot_and_notifies() -> None:
    spot = replace(MOCK_SPOTS[4], confirmed_bookings=())
    repository = MemorySpotRepository((spot,))
    payload, starts_at = _late_payload("cancel-ok")
    created = await create_reservation(
        repository, payload, now=starts_at - timedelta(hours=3)
    )

    cancelled = await cancel_reservation(
        repository, created.id, now=starts_at - timedelta(minutes=61)
    )

    assert cancelled.status == "cancelled"
    assert cancelled.entry_code is None
    stored_spot = await repository.get_by_id(spot.id)
    assert is_spot_available(stored_spot, payload.starts_at, payload.ends_at)
    kinds = [item.kind for item in await repository.get_notifications(DEMO_CUSTOMER_ID)]
    assert kinds == ["booking_cancelled"]


@pytest.mark.anyio
async def test_cancel_inside_60_minutes_is_rejected() -> None:
    repository = MemorySpotRepository((replace(MOCK_SPOTS[4], confirmed_bookings=()),))
    payload, starts_at = _late_payload("cancel-late")
    created = await create_reservation(
        repository, payload, now=starts_at - timedelta(hours=3)
    )

    with pytest.raises(ReservationCancelTooLate):
        await cancel_reservation(
            repository, created.id, now=starts_at - timedelta(minutes=59)
        )


@pytest.mark.anyio
async def test_cancel_exactly_60_minutes_before_the_start_is_rejected() -> None:
    # Specification, open point 1: from the moment 60 minutes before the start it is not free.
    repository = MemorySpotRepository((replace(MOCK_SPOTS[4], confirmed_bookings=()),))
    payload, starts_at = _late_payload("cancel-boundary")
    created = await create_reservation(
        repository, payload, now=starts_at - timedelta(hours=3)
    )

    with pytest.raises(ReservationCancelTooLate):
        await cancel_reservation(
            repository, created.id, now=starts_at - timedelta(minutes=60)
        )
    cancelled = await cancel_reservation(
        repository, created.id, now=starts_at - timedelta(minutes=60, microseconds=1)
    )
    assert cancelled.status == "cancelled"


@pytest.mark.anyio
async def test_paid_exactly_60_minutes_before_the_start_is_late() -> None:
    repository = MemorySpotRepository((replace(MOCK_SPOTS[4], confirmed_bookings=()),))
    payload, starts_at = _late_payload("paid-boundary")
    await create_reservation(repository, payload, now=starts_at - timedelta(minutes=60))

    (stored,) = repository._reservations.values()
    assert stored.paid_late is True


@pytest.mark.anyio
async def test_cancelled_reservation_cannot_be_cancelled_again() -> None:
    repository = MemorySpotRepository((replace(MOCK_SPOTS[4], confirmed_bookings=()),))
    payload, starts_at = _late_payload("cancel-twice")
    created = await create_reservation(
        repository, payload, now=starts_at - timedelta(hours=3)
    )
    await cancel_reservation(repository, created.id, now=starts_at - timedelta(hours=2))

    with pytest.raises(ReservationAlreadyCancelled):
        await cancel_reservation(
            repository, created.id, now=starts_at - timedelta(hours=2)
        )


def test_cancel_route_returns_not_found_for_unknown_reservation() -> None:
    repository = MemorySpotRepository(())
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            response = client.post("/api/reservations/999/cancel")
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert response.status_code == 404


def test_cancel_route_cancels_a_future_reservation() -> None:
    repository = MemorySpotRepository((replace(MOCK_SPOTS[2], confirmed_bookings=()),))
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            created = client.post("/api/reservations", json=_payload())
            cancelled = client.post(f"/api/reservations/{created.json()['id']}/cancel")
            again = client.post(f"/api/reservations/{created.json()['id']}/cancel")
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"
    assert again.status_code == 409


@pytest.mark.anyio
async def test_finished_reservation_never_gets_a_code() -> None:
    repository = MemorySpotRepository((replace(MOCK_SPOTS[4], confirmed_bookings=()),))
    payload, starts_at = _late_payload("ended-unreleased")
    created = await create_reservation(
        repository, payload, now=starts_at - timedelta(hours=3)
    )

    await repository.release_due_entry_codes(payload.ends_at + timedelta(days=1))

    stored = await repository.get_reservation(created.id, DEMO_CUSTOMER_ID)
    assert stored.entry_code_released is False
    assert await repository.get_notifications(DEMO_CUSTOMER_ID) == []


@pytest.mark.anyio
async def test_amount_rounds_half_up_like_the_frontend_price() -> None:
    # 1.25 EUR/h for 30 minutes: base 62.5 cents -> 63 (half up in whole cents, as bookingPrice.js), fee 8, total 71.
    spot = replace(MOCK_SPOTS[4], price=1.25, confirmed_bookings=())
    repository = MemorySpotRepository((spot,))
    starts_at = datetime(2026, 12, 22, 18, tzinfo=UTC)
    payload = ReservationCreate(
        spot_id=spot.id,
        starts_at=starts_at,
        ends_at=starts_at + timedelta(minutes=30),
        vehicle_plate="KE 123 AB",
        attempt_id="rounding",
    )

    created = await create_reservation(repository, payload, now=starts_at - timedelta(hours=3))

    assert created.amount == 0.71


@pytest.mark.anyio
@pytest.mark.parametrize(
    ("starts_at", "ends_at", "amount"),
    [
        # 01:00-04:00 on the clock is 4 real hours when the clocks go back and 2 when they go forward.
        ("2027-10-31T01:00:00+02:00", "2027-10-31T04:00:00+01:00", 8.96),
        ("2027-03-28T01:00:00+01:00", "2027-03-28T04:00:00+02:00", 4.48),
    ],
)
async def test_amount_is_for_the_real_time_on_a_clock_change_night(starts_at, ends_at, amount) -> None:
    # The team chose real time (DST proposal, option A); frontend/src/lib/formatDate.js termMinutes counts the same.
    spot = replace(MOCK_SPOTS[4], price=2.0, confirmed_bookings=())  # open 18:00-07:00 every day
    repository = MemorySpotRepository((spot,))
    payload = ReservationCreate(
        spot_id=spot.id,
        starts_at=datetime.fromisoformat(starts_at),
        ends_at=datetime.fromisoformat(ends_at),
        vehicle_plate="KE 123 AB",
        attempt_id="clock-change-" + starts_at,
    )

    created = await create_reservation(repository, payload, now=payload.starts_at - timedelta(hours=3))

    assert created.amount == amount


def test_reservation_times_use_the_bratislava_offset_in_winter_and_summer() -> None:
    repository = MemorySpotRepository((replace(MOCK_SPOTS[2], confirmed_bookings=()),))
    app.dependency_overrides[get_spot_repository] = lambda: repository
    winter = _payload()
    summer = {
        **_payload(),
        "starts_at": "2098-07-15T08:00:00+02:00",
        "ends_at": "2098-07-15T09:00:00+02:00",
        "attempt_id": "summer",
    }
    try:
        with TestClient(app) as client:
            winter_response = client.post("/api/reservations", json=winter)
            summer_response = client.post("/api/reservations", json=summer)
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert winter_response.json()["starts_at"] == "2098-12-15T08:00:00+01:00"
    assert summer_response.json()["starts_at"] == "2098-07-15T08:00:00+02:00"


def test_broken_reservation_record_does_not_fail_the_reservation_list() -> None:
    repository = MemorySpotRepository((replace(MOCK_SPOTS[2], confirmed_bookings=()),))
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            created = client.post("/api/reservations", json=_payload())
            # Break the spot so the code can no longer be released for this reservation.
            spot = asyncio.run(repository.get_by_id(3))
            asyncio.run(repository.save(replace(spot, entry_code=None)))
            reservation = asyncio.run(
                repository.get_reservation(created.json()["id"], DEMO_CUSTOMER_ID)
            )
            repository._reservations[reservation.id] = replace(reservation, paid_late=True)
            listed = client.get("/api/reservations")
            notifications = client.get("/api/notifications")
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert listed.status_code == 200
    assert notifications.status_code == 200
