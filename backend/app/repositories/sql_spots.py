"""SpotRepository on PostgreSQL + PostGIS (DATA_SOURCE=db).

Read side only for now: every write method raises NotImplementedError until the
write side (bookings, capacity counting and locking) is added. The exception is
releasing due entry codes, which the reservation and notification lists run
before they read.

The repository never commits: the caller owns the transaction (one per request,
see app/api/deps.py).
"""

import logging
from collections import defaultdict
from datetime import datetime, timedelta

from geoalchemy2 import Geography, Geometry
from sqlalchemy import Select, cast, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.customer import CustomerContact
from app.domain.geo import haversine_m
from app.domain.notification import Notification
from app.domain.reservation import Reservation
from app.domain.spot import (
    ConfirmedBooking,
    DayAvailability,
    OneOffAvailability,
    ProviderType,
    Spot,
    SpotType,
    WeeklyAvailability,
)
from app.models import Booking as BookingRow
from app.models import Notification as NotificationRow
from app.models import Spot as SpotRow
from app.models import SpotAvailabilityOverride as OverrideRow
from app.models import SpotPhoto as PhotoRow
from app.models import SpotWeeklyWindow as WeeklyWindowRow
from app.models import User as UserRow

# The fixed demo user of the prototype: the customer of the app and the owner of
# its listings, the same user 1 as in app/db/seed.py.
DEMO_OWNER_ID = 1
CODE_RELEASE_LEAD = timedelta(minutes=5)
# ST_DWithin measures on a slightly larger sphere than haversine_m, so it only
# narrows the search with the index; haversine_m decides, as in the memory version.
_RADIUS_MARGIN_M = 1.0
WEEKDAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")

logger = logging.getLogger(__name__)

_LATITUDE = func.ST_Y(cast(SpotRow.location, Geometry)).label("latitude")
_LONGITUDE = func.ST_X(cast(SpotRow.location, Geometry)).label("longitude")


class SqlSpotRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    # Read side

    async def get_by_id(self, spot_id: int) -> Spot | None:
        spots = await self._load_spots(_spot_query().where(SpotRow.id == spot_id))
        return spots[0] if spots else None

    async def get_owner_spots(self) -> list[Spot]:
        return await self._load_spots(
            _spot_query()
            .where(SpotRow.owner_id == DEMO_OWNER_ID, SpotRow.deleted_at.is_(None))
            .order_by(SpotRow.id)
        )

    async def get_owner_reservations(self) -> list[Reservation]:
        # Deleted spots included: past reservations still show them.
        return await self._load_reservations(
            _reservation_query()
            .where(SpotRow.owner_id == DEMO_OWNER_ID)
            .order_by(BookingRow.starts_at, BookingRow.id)
        )

    async def get_customer_contact(self, customer_id: int) -> CustomerContact | None:
        row = (
            await self._session.execute(
                select(UserRow.first_name, UserRow.phone).where(UserRow.id == customer_id)
            )
        ).one_or_none()
        return CustomerContact(first_name=row.first_name, phone=row.phone) if row else None

    async def is_owner_registration_complete(self) -> bool:
        return await self.get_owner_provider_type() is not None

    async def get_owner_provider_type(self) -> ProviderType | None:
        row = (
            await self._session.execute(
                select(
                    UserRow.provider_type,
                    UserRow.owner_registration_completed_at,
                ).where(UserRow.id == DEMO_OWNER_ID)
            )
        ).one_or_none()
        # The provider type counts only once the registration is complete.
        if row is None or row.owner_registration_completed_at is None:
            return None
        return row.provider_type

    async def get_notifications(self, customer_id: int) -> list[Notification]:
        rows = (
            await self._session.scalars(
                select(NotificationRow)
                .where(NotificationRow.user_id == customer_id)
                .order_by(NotificationRow.created_at.desc(), NotificationRow.id.desc())
            )
        ).all()
        return [_notification(row) for row in rows]

    async def get_reservation_by_attempt_id(self, attempt_id: str) -> Reservation | None:
        reservations = await self._load_reservations(
            _reservation_query().where(BookingRow.attempt_id == attempt_id)
        )
        return reservations[0] if reservations else None

    async def get_reservation(
        self,
        reservation_id: int,
        customer_id: int,
    ) -> Reservation | None:
        reservations = await self._load_reservations(
            _reservation_query().where(
                BookingRow.id == reservation_id,
                BookingRow.customer_id == customer_id,
            )
        )
        return reservations[0] if reservations else None

    async def get_reservations(self, customer_id: int) -> list[Reservation]:
        return await self._load_reservations(
            _reservation_query()
            .where(BookingRow.customer_id == customer_id)
            .order_by(BookingRow.starts_at, BookingRow.id)
        )

    async def find_candidates(
        self,
        *,
        center_latitude: float,
        center_longitude: float,
        radius_m: float,
        price_from: float | None,
        price_to: float | None,
        spot_type: SpotType | None,
        vehicle_height_cm: float | None,
    ) -> list[Spot]:
        center = cast(
            func.ST_SetSRID(func.ST_MakePoint(center_longitude, center_latitude), 4326),
            Geography,
        )
        query = _spot_query().where(
            SpotRow.status == "active",
            SpotRow.deleted_at.is_(None),
            func.ST_DWithin(SpotRow.location, center, radius_m + _RADIUS_MARGIN_M),
        )
        if price_from is not None:
            query = query.where(SpotRow.price_per_hour >= price_from)
        if price_to is not None:
            query = query.where(SpotRow.price_per_hour <= price_to)
        if spot_type is not None:
            query = query.where(SpotRow.spot_type == spot_type)
        if vehicle_height_cm is not None:
            query = query.where(
                or_(
                    SpotRow.max_vehicle_height_cm.is_(None),
                    SpotRow.max_vehicle_height_cm >= vehicle_height_cm,
                )
            )
        return [
            spot
            for spot in await self._load_spots(query)
            if haversine_m(center_latitude, center_longitude, spot.latitude, spot.longitude)
            <= radius_m
        ]

    # Writes that the read endpoints need

    async def add_notification(
        self,
        customer_id: int,
        *,
        kind: str,
        title: str,
        body: str,
    ) -> Notification:
        row = NotificationRow(user_id=customer_id, kind=kind, title=title, body=body)
        self._session.add(row)
        await self._session.flush()
        await self._session.refresh(row)
        return _notification(row)

    async def release_due_entry_codes(self, now: datetime) -> None:
        due = (
            await self._session.execute(
                select(
                    BookingRow.id,
                    BookingRow.customer_id,
                    SpotRow.entry_method,
                    SpotRow.entry_code,
                )
                .join(SpotRow, SpotRow.id == BookingRow.spot_id)
                .where(
                    BookingRow.status == "confirmed",
                    BookingRow.entry_code_released.is_(False),
                    # A finished reservation never gets a code afterwards.
                    BookingRow.ends_at > now,
                    or_(
                        BookingRow.paid_late.is_(True),
                        BookingRow.starts_at <= now + CODE_RELEASE_LEAD,
                    ),
                )
                .order_by(BookingRow.id)
            )
        ).all()
        for row in due:
            if row.entry_method != "code":
                continue
            if row.entry_code is None:
                logger.error("Reservation %s: code-entry spot has no code", row.id)
                continue
            # The condition makes a release by a parallel request or the background
            # task wait and then match nothing, so the notification is sent once.
            released = (
                await self._session.execute(
                    update(BookingRow)
                    .where(BookingRow.id == row.id, BookingRow.entry_code_released.is_(False))
                    .values(entry_code_released=True)
                    .returning(BookingRow.id)
                )
            ).scalar_one_or_none()
            if released is None:
                continue
            await self.add_notification(
                row.customer_id,
                kind="code_released",
                title="Entry code is available",
                body="See the reservation details. The code is not included here.",
            )

    # Write side: not implemented yet

    async def get_next_id(self) -> int:
        raise _write_side_missing("get_next_id")

    async def save(self, spot: Spot) -> None:
        raise _write_side_missing("save")

    async def save_owner_spot(self, spot: Spot) -> None:
        raise _write_side_missing("save_owner_spot")

    async def complete_owner_registration(self, provider_type: ProviderType) -> None:
        raise _write_side_missing("complete_owner_registration")

    async def mark_notification_read(
        self,
        customer_id: int,
        notification_id: int,
        is_read: bool,
    ) -> Notification | None:
        raise _write_side_missing("mark_notification_read")

    async def add_reservation(self, **_: object) -> Reservation:
        raise _write_side_missing("add_reservation")

    async def cancel_reservation(self, reservation_id: int) -> Reservation:
        raise _write_side_missing("cancel_reservation")

    # Loading

    async def _load_spots(self, query: Select) -> list[Spot]:
        rows = (await self._session.execute(query)).all()
        if not rows:
            return []
        spot_ids = [row.Spot.id for row in rows]

        photos: dict[int, list[str]] = defaultdict(list)
        for photo in await self._session.scalars(
            select(PhotoRow)
            .where(PhotoRow.spot_id.in_(spot_ids))
            .order_by(PhotoRow.spot_id, PhotoRow.position)
        ):
            photos[photo.spot_id].append(photo.url)

        windows: dict[int, list[DayAvailability]] = defaultdict(list)
        for window in await self._session.scalars(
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
        for override in await self._session.scalars(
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
        for booking in await self._session.scalars(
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

    async def _load_reservations(self, query: Select) -> list[Reservation]:
        return [_reservation(row.Booking, row.entry_code) for row in await self._session.execute(query)]


def _spot_query() -> Select:
    return (
        select(SpotRow, _LATITUDE, _LONGITUDE, UserRow.provider_type)
        .join(UserRow, UserRow.id == SpotRow.owner_id)
    )


def _reservation_query() -> Select:
    return select(BookingRow, SpotRow.entry_code).join(SpotRow, SpotRow.id == BookingRow.spot_id)


def _reservation(booking: BookingRow, entry_code: str | None) -> Reservation:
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


def _notification(row: NotificationRow) -> Notification:
    return Notification(
        id=row.id,
        kind=row.kind,
        title=row.title,
        body=row.body,
        created_at=row.created_at,
        is_read=row.is_read,
    )


def _write_side_missing(method: str) -> NotImplementedError:
    return NotImplementedError(
        f"SqlSpotRepository.{method} is not implemented yet: DATA_SOURCE=db is read-only for now"
    )
