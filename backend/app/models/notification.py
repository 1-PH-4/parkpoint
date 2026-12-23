import datetime as dt

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, String, false, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Notification(Base):
    __tablename__ = "notifications"
    __table_args__ = (
        # A user's notifications, newest first.
        Index("ix_notifications_user_id_created_at", "user_id", "created_at"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    # Plain text without a CHECK, because the values keep changing. The backend
    # uses booking_cancelled, code_released and code_changed today.
    kind: Mapped[str] = mapped_column(String)
    # English; the frontend shows its own Slovak text for each kind.
    title: Mapped[str] = mapped_column(String)
    body: Mapped[str] = mapped_column(String)
    created_at: Mapped[dt.datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
    is_read: Mapped[bool] = mapped_column(Boolean, server_default=false())
