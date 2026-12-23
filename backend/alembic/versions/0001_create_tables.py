"""Create all tables

Revision ID: 0001
Revises:
Create Date: 2026-12-15 12:00:00
"""
from collections.abc import Sequence

import sqlalchemy as sa
from geoalchemy2 import Geography

from alembic import op

revision: str = "0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

TABLES = (
    "users",
    "spots",
    "spot_photos",
    "spot_weekly_windows",
    "spot_availability_overrides",
    "vehicles",
    "bookings",
    "notifications",
    "parking_prediction_data",
)


def upgrade() -> None:
    # On Supabase, enable PostGIS in Dashboard -> Database -> Extensions first.
    # Then this line does nothing.
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")

    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("first_name", sa.String(), nullable=False),
        sa.Column("last_name", sa.String(), nullable=False),
        sa.Column("email", sa.String(), nullable=False),
        sa.Column("phone", sa.String(), nullable=True),
        sa.Column("photo_url", sa.String(), nullable=True),
        # Account-wide, saved when the owner registration is completed.
        sa.Column("provider_type", sa.String(), nullable=True),
        sa.Column(
            "owner_registration_completed_at",
            sa.DateTime(timezone=True),
            nullable=True,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "provider_type IN ('business', 'private')",
            name="ck_users_provider_type",
        ),
        sa.CheckConstraint(
            "owner_registration_completed_at IS NULL OR provider_type IS NOT NULL",
            name="ck_users_registration_provider_type",
        ),
    )
    # Emails are unique without regard to case.
    op.create_index(
        "uq_users_email_lower",
        "users",
        [sa.text("lower(email)")],
        unique=True,
    )

    op.create_table(
        "spots",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("owner_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("district", sa.String(), nullable=False),
        sa.Column("city", sa.String(), nullable=True),
        sa.Column("address", sa.String(), nullable=False),
        sa.Column(
            "location",
            Geography(geometry_type="POINT", srid=4326, spatial_index=False),
            nullable=False,
        ),
        sa.Column("spot_type", sa.String(), nullable=False),
        sa.Column("entry_method", sa.String(), nullable=False),
        sa.Column("max_vehicle_height_cm", sa.Integer(), nullable=True),
        # How many cars can park at the same time (see the bookings table).
        sa.Column(
            "capacity",
            sa.SmallInteger(),
            server_default="1",
            nullable=False,
        ),
        sa.Column(
            "description",
            sa.String(length=200),
            server_default="",
            nullable=False,
        ),
        sa.Column("entry_code", sa.String(), nullable=True),
        sa.Column("price_per_hour", sa.Numeric(8, 2), nullable=False),
        sa.Column("status", sa.String(), server_default="active", nullable=False),
        # Set when the owner deletes the listing; the row stays for past bookings.
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "spot_type IN ('outdoor', 'covered')",
            name="ck_spots_spot_type",
        ),
        sa.CheckConstraint(
            "entry_method IN ('free', 'code', 'doorman', 'barrier',"
            " 'key_or_chip', 'visitor_registration')",
            name="ck_spots_entry_method",
        ),
        sa.CheckConstraint(
            "status IN ('active', 'paused', 'pending')",
            name="ck_spots_status",
        ),
        sa.CheckConstraint("price_per_hour > 0", name="ck_spots_price_per_hour"),
        sa.CheckConstraint(
            "max_vehicle_height_cm IS NULL OR max_vehicle_height_cm > 0",
            name="ck_spots_max_vehicle_height_cm",
        ),
        sa.CheckConstraint("capacity BETWEEN 1 AND 10", name="ck_spots_capacity"),
    )
    op.create_index("ix_spots_owner_id", "spots", ["owner_id"])
    # Nearby search only looks at spots that are not deleted.
    op.create_index(
        "idx_spots_location",
        "spots",
        ["location"],
        postgresql_using="gist",
        postgresql_where=sa.text("deleted_at IS NULL"),
    )

    op.create_table(
        "spot_photos",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "spot_id",
            sa.Integer(),
            sa.ForeignKey("spots.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("url", sa.String(), nullable=False),
        sa.Column("position", sa.SmallInteger(), nullable=False),
        sa.UniqueConstraint(
            "spot_id",
            "position",
            name="uq_spot_photos_spot_id_position",
        ),
        sa.CheckConstraint(
            "position BETWEEN 1 AND 3",
            name="ck_spot_photos_position",
        ),
    )

    op.create_table(
        "spot_weekly_windows",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "spot_id",
            sa.Integer(),
            sa.ForeignKey("spots.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("day_of_week", sa.SmallInteger(), nullable=False),
        sa.Column("start_time", sa.Time(), nullable=False),
        sa.Column("end_time", sa.Time(), nullable=False),
        sa.UniqueConstraint(
            "spot_id",
            "day_of_week",
            name="uq_spot_weekly_windows_spot_id_day_of_week",
        ),
        sa.CheckConstraint(
            "day_of_week BETWEEN 0 AND 6",
            name="ck_spot_weekly_windows_day_of_week",
        ),
        sa.CheckConstraint(
            "start_time <> end_time"
            " OR (start_time = '00:00' AND end_time = '00:00')",
            name="ck_spot_weekly_windows_start_end",
        ),
    )

    op.create_table(
        "spot_availability_overrides",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "spot_id",
            sa.Integer(),
            sa.ForeignKey("spots.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("kind", sa.String(), nullable=False),
        sa.Column("start_time", sa.Time(), nullable=True),
        sa.Column("end_time", sa.Time(), nullable=True),
        sa.UniqueConstraint(
            "spot_id",
            "date",
            name="uq_spot_availability_overrides_spot_id_date",
        ),
        sa.CheckConstraint(
            "kind IN ('blocked', 'one_off')",
            name="ck_spot_availability_overrides_kind",
        ),
        sa.CheckConstraint(
            "(kind = 'blocked' AND start_time IS NULL AND end_time IS NULL)"
            " OR (kind = 'one_off' AND start_time IS NOT NULL"
            " AND end_time IS NOT NULL"
            " AND (start_time <> end_time"
            " OR (start_time = '00:00' AND end_time = '00:00')))",
            name="ck_spot_availability_overrides_times",
        ),
    )

    op.create_table(
        "vehicles",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "user_id",
            sa.Integer(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("brand", sa.String(), nullable=False),
        sa.Column("model", sa.String(), nullable=False),
        sa.Column("plate", sa.String(), nullable=False),
        sa.Column("color", sa.String(), nullable=True),
        sa.Column("year", sa.Integer(), nullable=True),
        sa.Column("photo_url", sa.String(), nullable=True),
        sa.Column(
            "is_default",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.UniqueConstraint("user_id", "plate", name="uq_vehicles_user_id_plate"),
    )
    op.create_index("ix_vehicles_user_id", "vehicles", ["user_id"])
    op.create_index(
        "uq_vehicles_one_default_per_user",
        "vehicles",
        ["user_id"],
        unique=True,
        postgresql_where=sa.text("is_default"),
    )

    op.create_table(
        "bookings",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("reference", sa.String(), nullable=False),
        sa.Column("attempt_id", sa.String(), nullable=True),
        sa.Column("spot_id", sa.Integer(), sa.ForeignKey("spots.id"), nullable=False),
        sa.Column(
            "customer_id",
            sa.Integer(),
            sa.ForeignKey("users.id"),
            nullable=False,
        ),
        sa.Column(
            "vehicle_id",
            sa.Integer(),
            sa.ForeignKey("vehicles.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("vehicle_name", sa.String(), nullable=True),
        sa.Column("vehicle_plate", sa.String(), nullable=False),
        sa.Column("starts_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ends_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("spot_price", sa.Numeric(8, 2), nullable=False),
        sa.Column("platform_fee", sa.Numeric(8, 2), nullable=False),
        sa.Column("vat", sa.Numeric(8, 2), nullable=False),
        sa.Column("amount", sa.Numeric(8, 2), nullable=False),
        sa.Column("status", sa.String(), server_default="confirmed", nullable=False),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "paid_late",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False,
        ),
        sa.Column(
            "entry_code_released",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False,
        ),
        sa.Column("cancelled_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.UniqueConstraint("reference"),
        sa.UniqueConstraint("attempt_id"),
        sa.CheckConstraint("ends_at > starts_at", name="ck_bookings_interval"),
        sa.CheckConstraint(
            "status IN ('confirmed', 'cancelled', 'withdrawn')",
            name="ck_bookings_status",
        ),
        sa.CheckConstraint(
            "status = 'confirmed' OR cancelled_at IS NOT NULL",
            name="ck_bookings_cancelled_at",
        ),
        sa.CheckConstraint(
            "spot_price >= 0 AND platform_fee >= 0 AND vat >= 0 AND amount >= 0",
            name="ck_bookings_amounts",
        ),
    )
    # No overlap constraint: a spot holds spots.capacity cars, which an
    # exclusion constraint cannot count. The backend enforces it when it
    # creates a booking (see the comment on the Booking model).
    op.create_index("ix_bookings_customer_id", "bookings", ["customer_id"])
    op.create_index(
        "ix_bookings_spot_id_starts_at",
        "bookings",
        ["spot_id", "starts_at"],
    )

    op.create_table(
        "notifications",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "user_id",
            sa.Integer(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        # Plain text without a CHECK, because the values keep changing.
        sa.Column("kind", sa.String(), nullable=False),
        sa.Column("title", sa.String(), nullable=False),
        sa.Column("body", sa.String(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "is_read",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False,
        ),
    )
    op.create_index(
        "ix_notifications_user_id_created_at",
        "notifications",
        ["user_id", "created_at"],
    )

    op.create_table(
        "parking_prediction_data",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "spot_id",
            sa.Integer(),
            sa.ForeignKey("spots.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "booking_id",
            sa.Integer(),
            sa.ForeignKey("bookings.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("starts_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ends_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("status", sa.String(), nullable=False),
        sa.Column(
            "recorded_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint("ends_at > starts_at", name="ck_ppd_interval"),
        sa.CheckConstraint(
            "status IN ('available', 'reserved', 'blocked', 'inactive')",
            name="ck_ppd_status",
        ),
    )
    op.create_index(
        "ix_ppd_spot_id_starts_at",
        "parking_prediction_data",
        ["spot_id", "starts_at"],
    )

    # The backend connects as the table owner and ignores row level security.
    # With no policies, this blocks Supabase's public REST API (anon key)
    # from reading secret columns such as address and entry_code.
    for table in TABLES:
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
    # Alembic creates alembic_version just before this migration, in the same
    # transaction. Without RLS, anyone with the public key could change which
    # migrations count as applied.
    op.execute("ALTER TABLE alembic_version ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("parking_prediction_data")
    op.drop_table("notifications")
    op.drop_table("bookings")
    op.drop_table("vehicles")
    op.drop_table("spot_availability_overrides")
    op.drop_table("spot_weekly_windows")
    op.drop_table("spot_photos")
    op.drop_index("idx_spots_location", table_name="spots")
    op.drop_index("ix_spots_owner_id", table_name="spots")
    op.drop_table("spots")
    op.drop_table("users")
