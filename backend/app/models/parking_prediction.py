import datetime as dt

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

AVAILABILITY_STATUSES = ("available", "reserved", "blocked", "inactive")


class ParkingPredictionData(Base):
    """Append-only history of spot availability, used to train the prediction.

    Rows are never changed or deleted, only added. Everything that can be
    read from other tables (position, price, spot type, booking times) is
    not copied here, it is joined through spot_id and booking_id.
    """

    __tablename__ = "parking_prediction_data"
    __table_args__ = (
        CheckConstraint("ends_at > starts_at", name="ck_ppd_interval"),
        CheckConstraint(
            "status IN ('available', 'reserved', 'blocked', 'inactive')",
            name="ck_ppd_status",
        ),
        Index("ix_ppd_spot_id_starts_at", "spot_id", "starts_at"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    spot_id: Mapped[int] = mapped_column(
        ForeignKey("spots.id", ondelete="CASCADE"),
    )
    # Empty for free, blocked and inactive intervals.
    booking_id: Mapped[int | None] = mapped_column(
        ForeignKey("bookings.id", ondelete="SET NULL"),
        default=None,
    )
    starts_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))
    # available, reserved, blocked (by the owner), inactive (offer is off).
    status: Mapped[str] = mapped_column(String)
    # When the state was recorded. A cancellation is a new row with this time.
    recorded_at: Mapped[dt.datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
