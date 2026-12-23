import datetime as dt
from decimal import Decimal

from geoalchemy2 import Geography, WKBElement
from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    SmallInteger,
    String,
    Time,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

SPOT_TYPES = ("outdoor", "covered")
ENTRY_METHODS = (
    "free",
    "code",
    "doorman",
    "barrier",
    "key_or_chip",
    "visitor_registration",
)
SPOT_STATUSES = ("active", "paused", "pending")
OVERRIDE_KINDS = ("blocked", "one_off")


def _in(column: str, values: tuple[str, ...]) -> str:
    options = ", ".join(f"'{value}'" for value in values)
    return f"{column} IN ({options})"


class Spot(Base):
    __tablename__ = "spots"
    __table_args__ = (
        CheckConstraint(_in("spot_type", SPOT_TYPES), name="ck_spots_spot_type"),
        CheckConstraint(
            _in("entry_method", ENTRY_METHODS),
            name="ck_spots_entry_method",
        ),
        CheckConstraint(_in("status", SPOT_STATUSES), name="ck_spots_status"),
        CheckConstraint("price_per_hour > 0", name="ck_spots_price_per_hour"),
        CheckConstraint(
            "max_vehicle_height_cm IS NULL OR max_vehicle_height_cm > 0",
            name="ck_spots_max_vehicle_height_cm",
        ),
        CheckConstraint("capacity BETWEEN 1 AND 10", name="ck_spots_capacity"),
        # Nearby search only looks at spots that are not deleted.
        Index(
            "idx_spots_location",
            "location",
            postgresql_using="gist",
            postgresql_where=text("deleted_at IS NULL"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    name: Mapped[str] = mapped_column(String)
    district: Mapped[str] = mapped_column(String)
    # Nullable and never prefilled with "Kosice".
    city: Mapped[str | None] = mapped_column(String, default=None)
    # Secret until payment.
    address: Mapped[str] = mapped_column(String)
    # The exact position is public: it is the pin on the map.
    location: Mapped[WKBElement] = mapped_column(
        Geography("POINT", srid=4326, spatial_index=False),
    )
    spot_type: Mapped[str] = mapped_column(String)
    entry_method: Mapped[str] = mapped_column(String)
    max_vehicle_height_cm: Mapped[int | None] = mapped_column(default=None)
    # How many cars can park at the same time. The database does not stop
    # overbooking; see the comment on Booking for the rule.
    capacity: Mapped[int] = mapped_column(SmallInteger, server_default="1")
    # Secret until payment. Empty string is allowed, NULL is not.
    description: Mapped[str] = mapped_column(String(200), server_default="")
    # Secret until released, never part of any response schema.
    entry_code: Mapped[str | None] = mapped_column(String, default=None)
    price_per_hour: Mapped[Decimal] = mapped_column(Numeric(8, 2))
    status: Mapped[str] = mapped_column(String, server_default="active")
    # Set when the owner deletes the listing. The row stays for past bookings.
    # Every query for spots filters on deleted_at IS NULL, except views of past
    # bookings.
    deleted_at: Mapped[dt.datetime | None] = mapped_column(
        DateTime(timezone=True),
        default=None,
    )
    created_at: Mapped[dt.datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
    updated_at: Mapped[dt.datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )


class SpotPhoto(Base):
    __tablename__ = "spot_photos"
    __table_args__ = (
        UniqueConstraint(
            "spot_id",
            "position",
            name="uq_spot_photos_spot_id_position",
        ),
        CheckConstraint(
            "position BETWEEN 1 AND 3",
            name="ck_spot_photos_position",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    spot_id: Mapped[int] = mapped_column(
        ForeignKey("spots.id", ondelete="CASCADE"),
    )
    url: Mapped[str] = mapped_column(String)
    # 1 is the cover photo.
    position: Mapped[int] = mapped_column(SmallInteger)


class SpotWeeklyWindow(Base):
    __tablename__ = "spot_weekly_windows"
    __table_args__ = (
        UniqueConstraint(
            "spot_id",
            "day_of_week",
            name="uq_spot_weekly_windows_spot_id_day_of_week",
        ),
        CheckConstraint(
            "day_of_week BETWEEN 0 AND 6",
            name="ck_spot_weekly_windows_day_of_week",
        ),
        CheckConstraint(
            "start_time <> end_time"
            " OR (start_time = '00:00' AND end_time = '00:00')",
            name="ck_spot_weekly_windows_start_end",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    spot_id: Mapped[int] = mapped_column(
        ForeignKey("spots.id", ondelete="CASCADE"),
    )
    # 0 is Monday.
    day_of_week: Mapped[int] = mapped_column(SmallInteger)
    # Local time (Europe/Bratislava).
    start_time: Mapped[dt.time] = mapped_column(Time)
    # end_time < start_time means after midnight, 00:00 to 00:00 means the
    # whole day.
    end_time: Mapped[dt.time] = mapped_column(Time)


class SpotAvailabilityOverride(Base):
    __tablename__ = "spot_availability_overrides"
    __table_args__ = (
        UniqueConstraint(
            "spot_id",
            "date",
            name="uq_spot_availability_overrides_spot_id_date",
        ),
        CheckConstraint(
            _in("kind", OVERRIDE_KINDS),
            name="ck_spot_availability_overrides_kind",
        ),
        CheckConstraint(
            "(kind = 'blocked' AND start_time IS NULL AND end_time IS NULL)"
            " OR (kind = 'one_off' AND start_time IS NOT NULL"
            " AND end_time IS NOT NULL"
            " AND (start_time <> end_time"
            " OR (start_time = '00:00' AND end_time = '00:00')))",
            name="ck_spot_availability_overrides_times",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    spot_id: Mapped[int] = mapped_column(
        ForeignKey("spots.id", ondelete="CASCADE"),
    )
    date: Mapped[dt.date] = mapped_column(Date)
    # blocked: the regular window of that day is off.
    # one_off: a one-time window on a day without a regular one.
    kind: Mapped[str] = mapped_column(String)
    # Only for one_off, local time like the weekly windows: end_time < start_time
    # means after midnight, 00:00 to 00:00 means the whole day, other equal
    # times are not allowed. Both are NULL for blocked.
    start_time: Mapped[dt.time | None] = mapped_column(Time, default=None)
    end_time: Mapped[dt.time | None] = mapped_column(Time, default=None)
