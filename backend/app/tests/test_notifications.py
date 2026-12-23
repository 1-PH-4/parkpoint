import asyncio

from fastapi.testclient import TestClient

from app.api.deps import get_spot_repository
from app.main import app
from app.repositories.spots import DEMO_CUSTOMER_ID, MemorySpotRepository


def test_customer_can_list_and_mark_notifications_read() -> None:
    repository = MemorySpotRepository(())
    notification = asyncio.run(
        repository.add_notification(
            DEMO_CUSTOMER_ID,
            kind="code_changed",
            title="Access code changed",
            body="The owner changed the access code. See booking details.",
        )
    )
    app.dependency_overrides[get_spot_repository] = lambda: repository
    try:
        with TestClient(app) as client:
            listed = client.get("/api/notifications")
            updated = client.patch(
                f"/api/notifications/{notification.id}",
                json={"is_read": True},
            )
            missing = client.patch(
                "/api/notifications/999",
                json={"is_read": True},
            )
    finally:
        app.dependency_overrides.pop(get_spot_repository, None)

    assert listed.status_code == 200
    assert listed.json()[0]["kind"] == "code_changed"
    assert listed.json()[0]["is_read"] is False
    assert updated.status_code == 200
    assert updated.json()["is_read"] is True
    assert missing.status_code == 404
