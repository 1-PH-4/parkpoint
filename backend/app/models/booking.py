import datetime as dt
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
    false,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

BOOKING_STATUSES = ("confirmed", "cancelled", "withdrawn")


class Booking(Base):
    # The database does not stop overbooking: a spot holds spots.capacity cars,
    # and an exclusion constraint cannot count to N. The backend must:
    # - do every action that changes what can be booked in one transaction
    #   that first locks the spot row (SELECT ... FOR UPDATE):
    #   * creating a booking: count the confirmed bookings overlapping each
    #     30-minute slot and insert only if every slot stays below capacity;
    #   * deleting a spot: refuse while a confirmed booking has not ended;
    #   * pausing a spot: confirmed bookings stay, pausing never cancels them;
    #   * lowering capacity: refuse if confirmed overlapping bookings would
    #     exceed the new capacity;
    #   * blocking an availability window: refuse if it covers a confirmed
    #     booking;
    # - have no other code path that inserts bookings (the seed fills an empty
    #   database only).
    # Planned test, once CI has a PostGIS container: two simultaneous bookings
    # for the last free place, exactly one succeeds.
    __tablename__ = "bookings"
    __table_args__ = (
        CheckConstraint("ends_at > starts_at", name="ck_bookings_interval"),
        CheckConstraint(
            "status IN ('confirmed', 'cancelled', 'withdrawn')",
            name="ck_bookings_status",
        ),
        # A cancelled or withdrawn booking must say when.
        CheckConstraint(
            "status = 'confirmed' OR cancelled_at IS NOT NULL",
            name="ck_bookings_cancelled_at",
        ),
        CheckConstraint(
            "spot_price >= 0 AND platform_fee >= 0 AND vat >= 0 AND amount >= 0",
            name="ck_bookings_amounts",
        ),
        # Availability lookups: all bookings of one spot in a time range.
        Index("ix_bookings_spot_id_starts_at", "spot_id", "starts_at"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    # Public booking number shown to the customer, for example PP-2026-0142.
    reference: Mapped[str] = mapped_column(String, unique=True)
    # Sent by the client, so a retried payment never creates a duplicate.
    attempt_id: Mapped[str | None] = mapped_column(String, unique=True, default=None)
    spot_id: Mapped[int] = mapped_column(ForeignKey("spots.id"))
    customer_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    # The link is lost when the vehicle is deleted; the copy below stays.
    vehicle_id: Mapped[int | None] = mapped_column(
        ForeignKey("vehicles.id", ondelete="SET NULL"),
        default=None,
    )
    # Copy of the vehicle at the time of booking.
    vehicle_name: Mapped[str | None] = mapped_column(String, default=None)
    vehicle_plate: Mapped[str] = mapped_column(String)
    starts_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))
    # Price breakdown, copied at confirmation. VAT is already inside amount.
    spot_price: Mapped[Decimal] = mapped_column(Numeric(8, 2))
    platform_fee: Mapped[Decimal] = mapped_column(Numeric(8, 2))
    vat: Mapped[Decimal] = mapped_column(Numeric(8, 2))
    amount: Mapped[Decimal] = mapped_column(Numeric(8, 2))
    # Stored: confirmed, cancelled, withdrawn. "Upcoming", "in progress" and
    # "completed" are worked out from starts_at, ends_at and the current time.
    status: Mapped[str] = mapped_column(String, server_default="confirmed")
    paid_at: Mapped[dt.datetime | None] = mapped_column(
        DateTime(timezone=True),
        default=None,
    )
    paid_late: Mapped[bool] = mapped_column(Boolean, server_default=false())
    entry_code_released: Mapped[bool] = mapped_column(
        Boolean,
        server_default=false(),
    )
    cancelled_at: Mapped[dt.datetime | None] = mapped_column(
        DateTime(timezone=True),
        default=None,
    )
    created_at: Mapped[dt.datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
