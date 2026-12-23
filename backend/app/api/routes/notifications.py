from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_spot_repository
from app.repositories.spots import DEMO_CUSTOMER_ID, SpotRepository
from app.schemas.notification import NotificationRead, NotificationUpdate

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationRead])
async def customer_notifications(
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> list[NotificationRead]:
    await repository.release_due_entry_codes(datetime.now(UTC))
    notifications = await repository.get_notifications(DEMO_CUSTOMER_ID)
    return [NotificationRead.from_domain(item) for item in notifications]


@router.patch("/{notification_id}", response_model=NotificationRead)
async def update_customer_notification(
    notification_id: int,
    payload: NotificationUpdate,
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> NotificationRead:
    notification = await repository.mark_notification_read(
        DEMO_CUSTOMER_ID,
        notification_id,
        payload.is_read,
    )
    if notification is None:
        raise HTTPException(status_code=404, detail="Notification not found")
    return NotificationRead.from_domain(notification)
