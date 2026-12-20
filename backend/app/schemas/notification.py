from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.domain.notification import Notification
from app.schemas.reservation import LOCAL_TIMEZONE


class NotificationRead(BaseModel):
    id: int
    kind: str
    title: str
    body: str
    created_at: datetime
    is_read: bool

    @classmethod
    def from_domain(cls, notification: Notification) -> "NotificationRead":
        return cls(
            id=notification.id,
            kind=notification.kind,
            title=notification.title,
            body=notification.body,
            created_at=notification.created_at.astimezone(LOCAL_TIMEZONE),
            is_read=notification.is_read,
        )


class NotificationUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    is_read: bool
