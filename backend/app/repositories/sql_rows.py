"""Mapping between database rows and domain objects, for SqlSpotRepository.

Reading builds a whole Spot (photos, weekly windows, one-off and blocked days,
confirmed bookings) from its tables. Writing stores a Spot's own columns and
replaces its photos and availability rows; bookings are never written here.
"""

from collections import defaultdict
from datetime import UTC, datetime
from decimal import Decimal

from geoalchemy2 import Geometry, WKTElement
from sqlalchemy import Select, cast, delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.notification import Notification
from app.domain.reservation import Reservation
from app.domain.spot import (
    ConfirmedBooking,
    DayAvailability,
    OneOffAvailability,
    Spot,
    WeeklyAvailability,
)
from app.models import Booking as BookingRow
from app.models import Notification as NotificationRow
from app.models import Spot as SpotRow
from app.models import SpotAvailabilityOverride as OverrideRow
from app.models import SpotPhoto as PhotoRow
from app.models import SpotWeeklyWindow as WeeklyWindowRow
from app.models import User as UserRow

WEEKDAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")

_LATITUDE = func.ST_Y(cast(SpotRow.location, Geometry)).label("latitude")
_LONGITUDE = func.ST_X(cast(SpotRow.location, Geometry)).label("longitude")


# Reading


def spot_query() -> Select:
    return (
        select(SpotRow, _LATITUDE, _LONGITUDE, UserRow.provider_type)
        .join(UserRow, UserRow.id == SpotRow.owner_id)
    )


def reservation_query() -> Select:
    return select(BookingRow, SpotRow.entry_code).join(SpotRow, SpotRow.id == BookingRow.spot_id)


async def load_spots(session: AsyncSession, query: Select) -> list[Spot]:
    """Run a spot_query() and build each spot with its child rows.

    The spot rows are read first, so with FOR UPDATE the photos, windows and
    bookings are read only after the lock is held, and include every booking
    that another transaction committed before it.
    """
    rows = (await session.execute(query)).all()
    if not rows:
        return []
    spot_ids = [row.Spot.id for row in rows]

    photos: dict[int, list[str]] = defaultdict(list)
    for photo in await session.scalars(
        select(PhotoRow)
        .where(PhotoRow.spot_id.in_(spot_ids))
        .order_by(PhotoRow.spot_id, PhotoRow.position)
    ):
        photos[photo.spot_id].append(photo.url)

    windows: dict[int, list[DayAvailability]] = defaultdict(list)
    for window in await session.scalars(
        select(WeeklyWindowRow)
        .where(WeeklyWindowRow.spot_id.in_(spot_ids))
        .order_by(
            WeeklyWindowRow.spot_id,
            WeeklyWindowRow.day_of_week,
            WeeklyWindowRow.start_time,
        )
    ):
        windows[window.spot_id].append(
            DayAvailability(
                day=WEEKDAYS[window.day_of_week],
                starts_at=window.start_time,
                ends_at=window.end_time,
            )
        )

    one_offs: dict[int, list[OneOffAvailability]] = defaultdict(list)
    blocked: dict[int, list] = defaultdict(list)
    for override in await session.scalars(
        select(OverrideRow)
        .where(OverrideRow.spot_id.in_(spot_ids))
        .order_by(OverrideRow.spot_id, OverrideRow.date)
    ):
        if override.kind == "blocked":
            blocked[override.spot_id].append(override.date)
        else:
            one_offs[override.spot_id].append(
                OneOffAvailability(
                    date=override.date,
                    starts_at=override.start_time,
                    ends_at=override.end_time,
                )
            )

    entry_codes = {row.Spot.id: row.Spot.entry_code for row in rows}
    bookings: dict[int, list[ConfirmedBooking]] = defaultdict(list)
    for booking in await session.scalars(
        select(BookingRow)
        .where(BookingRow.spot_id.in_(spot_ids), BookingRow.status == "confirmed")
        .order_by(BookingRow.spot_id, BookingRow.starts_at, BookingRow.id)
    ):
        bookings[booking.spot_id].append(
            ConfirmedBooking(
                starts_at=booking.starts_at,
                ends_at=booking.ends_at,
                reservation_id=booking.id,
                customer_id=booking.customer_id,
                entry_code=entry_codes[booking.spot_id],
                entry_code_released=booking.entry_code_released,
            )
        )

    return [
        Spot(
            id=row.Spot.id,
            name=row.Spot.name,
            latitude=row.latitude,
            longitude=row.longitude,
            address=row.Spot.address,
            description=row.Spot.description,
            entry_code=row.Spot.entry_code,
            price=float(row.Spot.price_per_hour),
            district=row.Spot.district,
            spot_type=row.Spot.spot_type,
            entry_method=row.Spot.entry_method,
            max_vehicle_height_cm=row.Spot.max_vehicle_height_cm,
            capacity=row.Spot.capacity,
            # The provider type belongs to the owner's account.
            provider_type=row.provider_type,
            availability=WeeklyAvailability(windows=tuple(windows[row.Spot.id])),
            photos=tuple(photos[row.Spot.id]),
            one_off_windows=tuple(one_offs[row.Spot.id]),
            blocked_dates=tuple(blocked[row.Spot.id]),
            status=row.Spot.status,
            confirmed_bookings=tuple(bookings[row.Spot.id]),
            city=row.Spot.city,
            deleted=row.Spot.deleted_at is not None,
        )
        for row in rows
    ]


async def load_reservations(session: AsyncSession, query: Select) -> list[Reservation]:
    return [to_reservation(row.Booking, row.entry_code) for row in await session.execute(query)]


def to_reservation(booking: BookingRow, entry_code: str | None) -> Reservation:
    return Reservation(
        id=booking.id,
        spot_id=booking.spot_id,
        customer_id=booking.customer_id,
        starts_at=booking.starts_at,
        ends_at=booking.ends_at,
        vehicle_plate=booking.vehicle_plate,
        amount=float(booking.amount),
        # Bookings made outside the app (the seed) may have no attempt id.
        attempt_id=booking.attempt_id or booking.reference,
        paid_at=booking.paid_at or booking.created_at,
        paid_late=booking.paid_late,
        # The spot's current code; responses show it only once it is released.
        entry_code=entry_code,
        owner_earnings=float(booking.spot_price),
        entry_code_released=booking.entry_code_released,
        # A withdrawn booking is not active either, like a cancelled one.
        state="confirmed" if booking.status == "confirmed" else "cancelled",
    )


def to_notification(row: NotificationRow) -> Notification:
    return Notification(
        id=row.id,
        kind=row.kind,
        title=row.title,
        body=row.body,
        created_at=row.created_at,
        is_read=row.is_read,
    )


# Writing


async def write_spot(session: AsyncSession, spot: Spot, *, owner_id: int | None) -> None:
    """Insert or update the spot's own row and replace its photos and availability.

    owner_id is used only for a new spot; an existing spot keeps its owner.
    """
    row = await session.get(SpotRow, spot.id)
    if row is None:
        if owner_id is None:
            raise LookupError(f"Spot {spot.id} does not exist")
        row = SpotRow(id=spot.id, owner_id=owner_id)
        session.add(row)

    row.name = spot.name
    row.district = spot.district
    row.city = spot.city
    row.address = spot.address
    row.location = WKTElement(f"POINT({spot.longitude} {spot.latitude})", srid=4326)
    row.spot_type = spot.spot_type
    row.entry_method = spot.entry_method
    row.max_vehicle_height_cm = spot.max_vehicle_height_cm
    row.capacity = spot.capacity
    row.description = spot.description
    row.entry_code = spot.entry_code
    row.price_per_hour = Decimal(str(spot.price))
    row.status = spot.status
    # A deleted spot keeps the time it was first deleted.
    if spot.deleted and row.deleted_at is None:
        row.deleted_at = datetime.now(UTC)
    elif not spot.deleted:
        row.deleted_at = None
    row.updated_at = datetime.now(UTC)
    await session.flush()

    for child in (PhotoRow, WeeklyWindowRow, OverrideRow):
        await session.execute(delete(child).where(child.spot_id == spot.id))
    session.add_all(
        PhotoRow(spot_id=spot.id, url=url, position=position)
        for position, url in enumerate(spot.photos, start=1)
    )
    session.add_all(
        WeeklyWindowRow(
            spot_id=spot.id,
            day_of_week=WEEKDAYS.index(window.day),
            start_time=window.starts_at,
            end_time=window.ends_at,
        )
        for window in spot.availability.windows
    )
    session.add_all(
        OverrideRow(
            spot_id=spot.id,
            date=window.date,
            kind="one_off",
            start_time=window.starts_at,
            end_time=window.ends_at,
        )
        for window in spot.one_off_windows
    )
    session.add_all(
        OverrideRow(spot_id=spot.id, date=blocked_date, kind="blocked")
        for blocked_date in spot.blocked_dates
    )
    await session.flush()
