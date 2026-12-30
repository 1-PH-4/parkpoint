"""SpotRepository on PostgreSQL + PostGIS (DATA_SOURCE=db).

The repository never commits: the caller owns the transaction (one per request,
see app/api/deps.py). Services that change what can be booked read the spot
with get_by_id_for_update first, which locks its row until that transaction
ends; the row mapping lives in app/repositories/sql_rows.py.
"""

import logging
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from geoalchemy2 import Geography
from sqlalchemy import cast, func, or_, select, text, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.customer import CustomerContact
from app.domain.geo import haversine_m
from app.domain.notification import Notification
from app.domain.reservation import Reservation
from app.domain.spot import ProviderType, Spot, SpotType
from app.models import Booking as BookingRow
from app.models import Notification as NotificationRow
from app.models import Spot as SpotRow
from app.models import User as UserRow
from app.repositories.sql_rows import (
    load_reservations,
    load_spots,
    reservation_query,
    spot_query,
    to_notification,
    to_reservation,
    write_spot,
)

# The fixed demo user of the prototype: the customer of the app and the owner of
# its listings, the same user 1 as in app/db/seed.py.
DEMO_OWNER_ID = 1
CODE_RELEASE_LEAD = timedelta(minutes=5)
# ST_DWithin measures on a slightly larger sphere than haversine_m, so it only
# narrows the search with the index; haversine_m decides, as in the memory version.
_RADIUS_MARGIN_M = 1.0

logger = logging.getLogger(__name__)


class SqlSpotRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    # Spots

    async def get_by_id(self, spot_id: int) -> Spot | None:
        spots = await load_spots(self._session, spot_query().where(SpotRow.id == spot_id))
        return spots[0] if spots else None

    async def get_by_id_for_update(self, spot_id: int) -> Spot | None:
        """The spot, with its row locked until the transaction ends.

        Only the spot row is locked (FOR UPDATE OF spots), never its owner. Lock the
        spot before touching its bookings, so two transactions cannot deadlock.
        """
        spots = await load_spots(
            self._session,
            spot_query().where(SpotRow.id == spot_id).with_for_update(of=SpotRow),
        )
        return spots[0] if spots else None

    async def get_owner_spots(self) -> list[Spot]:
        return await load_spots(
            self._session,
            spot_query()
            .where(SpotRow.owner_id == DEMO_OWNER_ID, SpotRow.deleted_at.is_(None))
            .order_by(SpotRow.id),
        )

    async def get_next_id(self) -> int:
        return (
            await self._session.execute(
                text("SELECT nextval(pg_get_serial_sequence('spots', 'id'))")
            )
        ).scalar_one()

    async def save(self, spot: Spot) -> None:
        await write_spot(self._session, spot, owner_id=None)

    async def save_owner_spot(self, spot: Spot) -> None:
        # Bookings are not written: customers always get the spot's current code.
        await write_spot(self._session, spot, owner_id=DEMO_OWNER_ID)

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
        query = spot_query().where(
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
            for spot in await load_spots(self._session, query)
            if haversine_m(center_latitude, center_longitude, spot.latitude, spot.longitude)
            <= radius_m
        ]

    # Owner and customers

    async def get_customer_contact(self, customer_id: int) -> CustomerContact | None:
        row = (
            await self._session.execute(
                select(UserRow.first_name, UserRow.last_name, UserRow.phone).where(
                    UserRow.id == customer_id
                )
            )
        ).one_or_none()
        if row is None:
            return None
        return CustomerContact(first_name=row.first_name, last_name=row.last_name, phone=row.phone)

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

    async def complete_owner_registration(self, provider_type: ProviderType) -> None:
        # The owner's spots get it through the join in spot_query().
        await self._session.execute(
            update(UserRow)
            .where(UserRow.id == DEMO_OWNER_ID)
            .values(
                provider_type=provider_type,
                owner_registration_completed_at=func.coalesce(
                    UserRow.owner_registration_completed_at, func.now()
                ),
            )
        )

    # Notifications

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
        return to_notification(row)

    async def get_notifications(self, customer_id: int) -> list[Notification]:
        rows = (
            await self._session.scalars(
                select(NotificationRow)
                .where(NotificationRow.user_id == customer_id)
                .order_by(NotificationRow.created_at.desc(), NotificationRow.id.desc())
            )
        ).all()
        return [to_notification(row) for row in rows]

    async def mark_notification_read(
        self,
        customer_id: int,
        notification_id: int,
        is_read: bool,
    ) -> Notification | None:
        row = (
            await self._session.scalars(
                update(NotificationRow)
                .where(
                    NotificationRow.id == notification_id,
                    NotificationRow.user_id == customer_id,
                )
                .values(is_read=is_read)
                .returning(NotificationRow)
            )
        ).one_or_none()
        return to_notification(row) if row else None

    # Reservations

    async def get_owner_reservations(self) -> list[Reservation]:
        # Deleted spots included: past reservations still show them.
        return await load_reservations(
            self._session,
            reservation_query()
            .where(SpotRow.owner_id == DEMO_OWNER_ID)
            .order_by(BookingRow.starts_at, BookingRow.id),
        )

    async def get_reservation_by_attempt_id(self, attempt_id: str) -> Reservation | None:
        reservations = await load_reservations(
            self._session, reservation_query().where(BookingRow.attempt_id == attempt_id)
        )
        return reservations[0] if reservations else None

    async def get_reservation(
        self,
        reservation_id: int,
        customer_id: int,
    ) -> Reservation | None:
        reservations = await load_reservations(
            self._session,
            reservation_query().where(
                BookingRow.id == reservation_id,
                BookingRow.customer_id == customer_id,
            ),
        )
        return reservations[0] if reservations else None

    async def get_reservations(self, customer_id: int) -> list[Reservation]:
        return await load_reservations(
            self._session,
            reservation_query()
            .where(BookingRow.customer_id == customer_id)
            .order_by(BookingRow.starts_at, BookingRow.id),
        )

    async def add_reservation(
        self,
        *,
        spot_id: int,
        customer_id: int,
        starts_at: datetime,
        ends_at: datetime,
        vehicle_plate: str,
        amount: float,
        attempt_id: str,
        paid_at: datetime,
        paid_late: bool,
        entry_code: str | None,
        owner_earnings: float,
    ) -> Reservation:
        """Insert a confirmed booking. The caller has locked the spot with
        get_by_id_for_update and checked its capacity in the same transaction."""
        booking_id = (
            await self._session.execute(
                text("SELECT nextval(pg_get_serial_sequence('bookings', 'id'))")
            )
        ).scalar_one()
        spot_price = Decimal(str(owner_earnings))
        total = Decimal(str(amount))
        row = BookingRow(
            id=booking_id,
            reference=f"PP-{booking_id:06d}",
            attempt_id=attempt_id,
            spot_id=spot_id,
            customer_id=customer_id,
            vehicle_plate=vehicle_plate,
            starts_at=starts_at,
            ends_at=ends_at,
            spot_price=spot_price,
            # The mock price has the 12 % fee but no VAT yet.
            platform_fee=total - spot_price,
            vat=Decimal("0.00"),
            amount=total,
            status="confirmed",
            paid_at=paid_at,
            paid_late=paid_late,
            entry_code_released=False,
        )
        self._session.add(row)
        await self._session.flush()
        await self._session.refresh(row)
        return to_reservation(row, entry_code)

    async def cancel_reservation(self, reservation_id: int) -> Reservation:
        row = (
            await self._session.scalars(
                update(BookingRow)
                .where(BookingRow.id == reservation_id)
                .values(status="cancelled", cancelled_at=datetime.now(UTC))
                .returning(BookingRow)
            )
        ).one()
        entry_code = (
            await self._session.execute(
                select(SpotRow.entry_code).where(SpotRow.id == row.spot_id)
            )
        ).scalar_one()
        return to_reservation(row, entry_code)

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
