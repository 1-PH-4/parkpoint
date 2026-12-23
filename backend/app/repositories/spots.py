import logging
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from typing import Protocol

from app.domain.customer import CustomerContact
from app.domain.geo import haversine_m
from app.domain.notification import Notification
from app.domain.reservation import Reservation
from app.domain.spot import ConfirmedBooking, ProviderType, Spot, SpotType
from app.mock.customers import MOCK_CUSTOMERS
from app.mock.spots import MOCK_OWNER_SPOT_IDS, MOCK_SPOTS

DEMO_CUSTOMER_ID = 1
CODE_RELEASE_LEAD = timedelta(minutes=5)

logger = logging.getLogger(__name__)


class SpotRepository(Protocol):
    async def get_next_id(self) -> int: ...

    async def get_by_id(self, spot_id: int) -> Spot | None: ...

    async def get_by_id_for_update(self, spot_id: int) -> Spot | None:
        """The spot, locked until the transaction ends (SELECT ... FOR UPDATE).

        Every action that changes what can be booked reads its spot with this
        first, and only then reads or changes the spot's bookings, so two such
        actions on one spot run one after the other and cannot deadlock.
        """
        ...

    async def save(self, spot: Spot) -> None: ...

    async def save_owner_spot(self, spot: Spot) -> None: ...

    async def get_owner_spots(self) -> list[Spot]:
        """The demo owner's listings, without deleted ones."""
        ...

    async def get_owner_reservations(self) -> list[Reservation]:
        """Every reservation at the demo owner's spots, deleted spots included, oldest start first."""
        ...

    async def get_customer_contact(self, customer_id: int) -> CustomerContact | None: ...

    async def is_owner_registration_complete(self) -> bool: ...

    async def get_owner_provider_type(self) -> ProviderType | None: ...

    async def complete_owner_registration(self, provider_type: ProviderType) -> None: ...

    async def add_notification(
        self,
        customer_id: int,
        *,
        kind: str,
        title: str,
        body: str,
    ) -> Notification: ...

    async def get_notifications(self, customer_id: int) -> list[Notification]: ...

    async def mark_notification_read(
        self,
        customer_id: int,
        notification_id: int,
        is_read: bool,
    ) -> Notification | None: ...

    async def get_reservation_by_attempt_id(self, attempt_id: str) -> Reservation | None: ...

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
    ) -> Reservation: ...

    async def get_reservation(
        self,
        reservation_id: int,
        customer_id: int,
    ) -> Reservation | None: ...

    async def get_reservations(self, customer_id: int) -> list[Reservation]: ...

    async def cancel_reservation(self, reservation_id: int) -> Reservation:
        """Mark the reservation cancelled and free its booking on the spot."""
        ...

    async def release_due_entry_codes(self, now: datetime) -> None: ...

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
        """Return active spots within an inclusive radius and inclusive price bounds.

        Radius is measured in meters from each stored exact position using
        geography distance semantics (PostGIS: ST_DWithin on a geography column
        with a spatial index). Type and vehicle-height filters are inclusive; a
        spot without a height limit fits any vehicle. Price bounds are inclusive.
        Results need not be ordered; the service sorts by exact distance
        from the search center and then spot ID.
        """
        ...


class MemorySpotRepository:
    def __init__(
        self,
        spots: tuple[Spot, ...] = MOCK_SPOTS,
        owner_spot_ids: tuple[int, ...] = MOCK_OWNER_SPOT_IDS,
        reservations: tuple[Reservation, ...] = (),
        customers: dict[int, CustomerContact] = MOCK_CUSTOMERS,
    ) -> None:
        self._spots = {spot.id: spot for spot in spots}
        # The demo owner's listings, the same ids as frontend/src/api/mock/ownerSpots.js.
        self._owner_spot_ids: set[int] = {
            spot_id for spot_id in owner_spot_ids if spot_id in self._spots
        }
        self._owner_provider_type: ProviderType | None = None
        self._notifications: dict[int, tuple[int, Notification]] = {}
        self._next_notification_id = 1
        self._customers = dict(customers)
        self._reservations: dict[int, Reservation] = {}
        self._reservation_attempts: dict[str, int] = {}
        self._next_reservation_id = 1
        for reservation in reservations:
            self._store_reservation(reservation)

    def _store_reservation(self, reservation: Reservation) -> None:
        """Keep the reservation and its booking on the spot, so search and the calendar see it."""
        self._reservations[reservation.id] = reservation
        self._reservation_attempts[reservation.attempt_id] = reservation.id
        self._next_reservation_id = max(self._next_reservation_id, reservation.id + 1)
        spot = self._spots[reservation.spot_id]
        self._spots[spot.id] = replace(
            spot,
            confirmed_bookings=(
                *spot.confirmed_bookings,
                ConfirmedBooking(
                    starts_at=reservation.starts_at,
                    ends_at=reservation.ends_at,
                    status="cancelled" if reservation.state == "cancelled" else "confirmed",
                    reservation_id=reservation.id,
                    customer_id=reservation.customer_id,
                    entry_code=reservation.entry_code,
                ),
            ),
        )

    async def get_next_id(self) -> int:
        return max(self._spots, default=0) + 1

    async def get_by_id(self, spot_id: int) -> Spot | None:
        return self._spots.get(spot_id)

    async def get_by_id_for_update(self, spot_id: int) -> Spot | None:
        # One process and no awaits between read and write: nothing to lock.
        return self._spots.get(spot_id)

    async def save(self, spot: Spot) -> None:
        self._spots[spot.id] = spot

    async def save_owner_spot(self, spot: Spot) -> None:
        self._spots[spot.id] = spot
        self._owner_spot_ids.add(spot.id)
        for booking in spot.confirmed_bookings:
            if booking.reservation_id is not None:
                reservation = self._reservations.get(booking.reservation_id)
                if reservation is not None:
                    self._reservations[reservation.id] = replace(
                        reservation,
                        entry_code=booking.entry_code,
                        entry_code_released=booking.entry_code_released,
                    )

    async def get_owner_spots(self) -> list[Spot]:
        return [
            self._spots[spot_id]
            for spot_id in sorted(self._owner_spot_ids)
            if not self._spots[spot_id].deleted
        ]

    async def get_owner_reservations(self) -> list[Reservation]:
        return sorted(
            (
                reservation
                for reservation in self._reservations.values()
                if reservation.spot_id in self._owner_spot_ids
            ),
            key=lambda reservation: (reservation.starts_at, reservation.id),
        )

    async def get_customer_contact(self, customer_id: int) -> CustomerContact | None:
        return self._customers.get(customer_id)

    async def is_owner_registration_complete(self) -> bool:
        return self._owner_provider_type is not None

    async def get_owner_provider_type(self) -> ProviderType | None:
        return self._owner_provider_type

    async def complete_owner_registration(self, provider_type: ProviderType) -> None:
        self._owner_provider_type = provider_type
        for spot_id in self._owner_spot_ids:
            self._spots[spot_id] = replace(
                self._spots[spot_id],
                provider_type=provider_type,
            )

    async def add_notification(
        self,
        customer_id: int,
        *,
        kind: str,
        title: str,
        body: str,
    ) -> Notification:
        notification = Notification(
            id=self._next_notification_id,
            kind=kind,
            title=title,
            body=body,
            created_at=datetime.now(UTC),
        )
        self._notifications[notification.id] = (customer_id, notification)
        self._next_notification_id += 1
        return notification

    async def get_notifications(self, customer_id: int) -> list[Notification]:
        return [
            notification
            for owner_id, notification in sorted(
                self._notifications.values(),
                key=lambda item: item[1].created_at,
                reverse=True,
            )
            if owner_id == customer_id
        ]

    async def mark_notification_read(
        self,
        customer_id: int,
        notification_id: int,
        is_read: bool,
    ) -> Notification | None:
        stored = self._notifications.get(notification_id)
        if stored is None or stored[0] != customer_id:
            return None
        updated = replace(stored[1], is_read=is_read)
        self._notifications[notification_id] = (customer_id, updated)
        return updated

    async def get_reservation_by_attempt_id(
        self,
        attempt_id: str,
    ) -> Reservation | None:
        reservation_id = self._reservation_attempts.get(attempt_id)
        return self._reservations.get(reservation_id) if reservation_id else None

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
        reservation = Reservation(
            id=self._next_reservation_id,
            spot_id=spot_id,
            customer_id=customer_id,
            starts_at=starts_at,
            ends_at=ends_at,
            vehicle_plate=vehicle_plate,
            amount=amount,
            attempt_id=attempt_id,
            paid_at=paid_at,
            paid_late=paid_late,
            entry_code=entry_code,
            owner_earnings=owner_earnings,
        )
        self._store_reservation(reservation)
        return reservation

    async def get_reservation(
        self,
        reservation_id: int,
        customer_id: int,
    ) -> Reservation | None:
        reservation = self._reservations.get(reservation_id)
        if reservation is None or reservation.customer_id != customer_id:
            return None
        return reservation

    async def get_reservations(self, customer_id: int) -> list[Reservation]:
        return sorted(
            (
                reservation
                for reservation in self._reservations.values()
                if reservation.customer_id == customer_id
            ),
            key=lambda reservation: reservation.starts_at,
        )

    async def cancel_reservation(self, reservation_id: int) -> Reservation:
        reservation = replace(self._reservations[reservation_id], state="cancelled")
        self._reservations[reservation_id] = reservation
        spot = self._spots.get(reservation.spot_id)
        if spot is not None:
            self._spots[spot.id] = replace(
                spot,
                confirmed_bookings=tuple(
                    replace(booking, status="cancelled")
                    if booking.reservation_id == reservation_id
                    else booking
                    for booking in spot.confirmed_bookings
                ),
            )
        return reservation

    async def release_due_entry_codes(self, now: datetime) -> None:
        for reservation in tuple(self._reservations.values()):
            # A finished reservation never gets a code (or a "code available" notification) afterwards.
            if reservation.state != "confirmed" or reservation.entry_code_released or (
                now >= reservation.ends_at
            ) or (
                not reservation.paid_late
                and now < reservation.starts_at - CODE_RELEASE_LEAD
            ):
                continue
            # A broken record is logged and skipped: one bad reservation must not fail every
            # GET /api/reservations and /api/notifications, which all run this release first.
            spot = self._spots.get(reservation.spot_id)
            if spot is None:
                logger.error("Reservation %s: spot is missing", reservation.id)
                continue
            if spot.entry_method != "code":
                continue
            if spot.entry_code is None:
                logger.error("Reservation %s: code-entry spot has no code", reservation.id)
                continue

            updated_reservation = replace(
                reservation,
                entry_code=spot.entry_code,
                entry_code_released=True,
            )
            updated_bookings = tuple(
                replace(
                    booking,
                    entry_code=spot.entry_code,
                    entry_code_released=True,
                )
                if booking.reservation_id == reservation.id
                else booking
                for booking in spot.confirmed_bookings
            )
            if updated_bookings == spot.confirmed_bookings:
                logger.error("Reservation %s: booking record is missing", reservation.id)
                continue
            self._reservations[reservation.id] = updated_reservation
            self._spots[spot.id] = replace(
                spot,
                confirmed_bookings=updated_bookings,
            )
            await self.add_notification(
                reservation.customer_id,
                kind="code_released",
                title="Entry code is available",
                body="See the reservation details. The code is not included here.",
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
        candidates = []
        for spot in self._spots.values():
            if not spot.is_active:
                continue
            if price_from is not None and spot.price < price_from:
                continue
            if price_to is not None and spot.price > price_to:
                continue
            if spot_type is not None and spot.spot_type != spot_type:
                continue
            if (
                vehicle_height_cm is not None
                and spot.max_vehicle_height_cm is not None
                and vehicle_height_cm > spot.max_vehicle_height_cm
            ):
                continue
            distance = haversine_m(
                center_latitude,
                center_longitude,
                spot.latitude,
                spot.longitude,
            )
            if distance <= radius_m:
                candidates.append(spot)
        return candidates
