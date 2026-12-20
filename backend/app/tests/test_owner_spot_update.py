import asyncio
from dataclasses import replace
from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.domain.spot import ConfirmedBooking
from app.main import app
from app.mock.spots import MOCK_SPOTS
from app.repositories.spots import DEMO_CUSTOMER_ID, MemorySpotRepository
from app.schemas.spot_creation import OwnerSpotUpdate
from app.services.owner_spot_update import (
    OwnerSpotUpdateInvalid,
    update_owner_spot,
)


def _future_start() -> datetime:
    # The service compares with the real clock, so bookings must stay in the future whenever the tests run.
    return datetime.now(UTC).replace(minute=0, second=0, microsecond=0) + timedelta(days=2)


@pytest.mark.anyio
async def test_entry_code_change_updates_confirmed_bookings_and_notifies_released(
) -> None:
    starts_at = _future_start()
    bookings = (
        ConfirmedBooking(
            starts_at=starts_at,
            ends_at=starts_at + timedelta(hours=1),
            customer_id=1,
            entry_code="1111",
            entry_code_released=True,
        ),
        ConfirmedBooking(
            starts_at=starts_at + timedelta(days=1),
            ends_at=starts_at + timedelta(days=1, hours=1),
            customer_id=2,
            entry_code="1111",
        ),
    )
    spot = replace(
        MOCK_SPOTS[0],
        id=101,
        entry_method="code",
        entry_code="1111",
        confirmed_bookings=bookings,
    )
    repository = MemorySpotRepository(())
    await repository.save_owner_spot(spot)

    updated = await update_owner_spot(
        repository,
        spot.id,
        OwnerSpotUpdate(entry_code="2222"),
    )

    assert [booking.entry_code for booking in updated.confirmed_bookings] == [
        "2222",
        "2222",
    ]
    assert len(await repository.get_notifications(1)) == 1
    assert await repository.get_notifications(2) == []


@pytest.mark.anyio
async def test_released_booking_without_customer_id_rejects_code_change() -> None:
    starts_at = _future_start()
    spot = replace(
        MOCK_SPOTS[0],
        id=101,
        entry_method="code",
        entry_code="1111",
        confirmed_bookings=(
            ConfirmedBooking(
                starts_at=starts_at,
                ends_at=starts_at + timedelta(hours=1),
                entry_code_released=True,
            ),
        ),
    )
    repository = MemorySpotRepository(())
    await repository.save_owner_spot(spot)

    with pytest.raises(OwnerSpotUpdateInvalid, match="customer ID"):
        await update_owner_spot(
            repository,
            spot.id,
            OwnerSpotUpdate(entry_code="2222"),
        )

    stored = (await repository.get_owner_spots())[0]
    assert stored.entry_code == "1111"


@pytest.mark.anyio
async def test_unchanged_entry_code_does_not_create_notification() -> None:
    starts_at = _future_start()
    spot = replace(
        MOCK_SPOTS[0],
        id=101,
        entry_method="code",
        entry_code="1111",
        confirmed_bookings=(
            ConfirmedBooking(
                starts_at=starts_at,
                ends_at=starts_at + timedelta(hours=1),
                customer_id=DEMO_CUSTOMER_ID,
                entry_code="1111",
                entry_code_released=True,
            ),
        ),
    )
    repository = MemorySpotRepository(())
    await repository.save_owner_spot(spot)

    await update_owner_spot(
        repository,
        spot.id,
        OwnerSpotUpdate(entry_code="1111"),
    )

    assert await repository.get_notifications(DEMO_CUSTOMER_ID) == []


def test_owner_code_change_is_visible_in_customer_notifications() -> None:
    starts_at = _future_start()
    spot = replace(
        MOCK_SPOTS[0],
        id=101,
        entry_method="code",
        entry_code="1111",
        confirmed_bookings=(
            ConfirmedBooking(
                starts_at=starts_at,
                ends_at=starts_at + timedelta(hours=1),
                customer_id=DEMO_CUSTOMER_ID,
                entry_code="1111",
                entry_code_released=True,
            ),
        ),
    )
    repository = MemorySpotRepository(())
    asyncio.run(repository.save_owner_spot(spot))
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            updated_spot = client.patch(
                f"/api/spots/{spot.id}",
                json={"entry_code": "2222"},
            )
            notifications = client.get("/api/notifications")
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert updated_spot.status_code == 200
    assert updated_spot.json()["entry_code"] == "2222"
    assert notifications.status_code == 200
    assert notifications.json()[0]["kind"] == "code_changed"
    assert notifications.json()[0]["title"] == "Access code changed"
    assert set(notifications.json()[0]) == {
        "id",
        "kind",
        "title",
        "body",
        "created_at",
        "is_read",
    }


@pytest.mark.anyio
async def test_code_change_skips_finished_reservations() -> None:
    ended_at = datetime.now(UTC) - timedelta(hours=1)
    spot = replace(
        MOCK_SPOTS[0],
        id=101,
        entry_method="code",
        entry_code="1111",
        confirmed_bookings=(
            ConfirmedBooking(
                starts_at=ended_at - timedelta(hours=1),
                ends_at=ended_at,
                customer_id=DEMO_CUSTOMER_ID,
                entry_code="1111",
                entry_code_released=True,
            ),
        ),
    )
    repository = MemorySpotRepository(())
    await repository.save_owner_spot(spot)

    updated = await update_owner_spot(
        repository,
        spot.id,
        OwnerSpotUpdate(entry_code="2222"),
    )

    assert updated.entry_code == "2222"
    assert updated.confirmed_bookings[0].entry_code == "1111"
    assert await repository.get_notifications(DEMO_CUSTOMER_ID) == []
