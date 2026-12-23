import datetime as dt

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    String,
    UniqueConstraint,
    false,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Vehicle(Base):
    __tablename__ = "vehicles"
    __table_args__ = (
        UniqueConstraint("user_id", "plate", name="uq_vehicles_user_id_plate"),
        # At most one default vehicle per user.
        Index(
            "uq_vehicles_one_default_per_user",
            "user_id",
            unique=True,
            postgresql_where=text("is_default"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )
    brand: Mapped[str] = mapped_column(String)
    model: Mapped[str] = mapped_column(String)
    plate: Mapped[str] = mapped_column(String)
    color: Mapped[str | None] = mapped_column(String, default=None)
    year: Mapped[int | None] = mapped_column(default=None)
    photo_url: Mapped[str | None] = mapped_column(String, default=None)
    is_default: Mapped[bool] = mapped_column(Boolean, server_default=false())
    created_at: Mapped[dt.datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
