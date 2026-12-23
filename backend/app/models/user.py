import datetime as dt

from sqlalchemy import CheckConstraint, DateTime, Index, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

PROVIDER_TYPES = ("business", "private")


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        # NULL passes a CHECK, so a user without a provider type is allowed.
        CheckConstraint(
            "provider_type IN ('business', 'private')",
            name="ck_users_provider_type",
        ),
        CheckConstraint(
            "owner_registration_completed_at IS NULL OR provider_type IS NOT NULL",
            name="ck_users_registration_provider_type",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    first_name: Mapped[str] = mapped_column(String)
    last_name: Mapped[str] = mapped_column(String)
    # Stored as typed; unique without regard to case (uq_users_email_lower).
    # Look users up with lower(email) = lower(:email).
    email: Mapped[str] = mapped_column(String)
    phone: Mapped[str | None] = mapped_column(String, default=None)
    photo_url: Mapped[str | None] = mapped_column(String, default=None)
    # Account-wide, saved when the owner registration is completed. A public
    # spot's provider type comes from its owner through spots.owner_id.
    provider_type: Mapped[str | None] = mapped_column(String, default=None)
    # NULL until the owner registration is completed; until then the owner's
    # spots stay pending.
    owner_registration_completed_at: Mapped[dt.datetime | None] = mapped_column(
        DateTime(timezone=True),
        default=None,
    )
    created_at: Mapped[dt.datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )


Index("uq_users_email_lower", func.lower(User.email), unique=True)
