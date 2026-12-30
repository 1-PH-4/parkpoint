from datetime import UTC, date, datetime, timedelta

from app.domain.avatar import avatar_color
from app.domain.customer import CustomerContact, last_initial
from app.domain.pricing import round_money
from app.domain.reservation import Reservation
from app.domain.spot import Spot
from app.repositories.spots import SpotRepository
from app.schemas.owner import (
    CustomerRead,
    IncomeDayRead,
    OwnerIncomeRead,
    OwnerOverviewRead,
    OwnerReservationRead,
    SpotReservationRead,
    VehicleRead,
)
from app.services.availability_rules import LOCAL_ZONE
from app.services.spot_status import OwnerSpotNotFound

INCOME_DAYS = 7
# How long the owner still sees the customer's phone after the end, e.g. to report an overstay (specification 9).
# Fixed 30 days, not a calendar month. Open point 7 (GDPR) is still not decided.
PHONE_VISIBLE_AFTER_END = timedelta(days=30)


async def get_owner_overview(
    repository: SpotRepository,
    *,
    now: datetime | None = None,
) -> OwnerOverviewRead:
    """Income and reservations of the demo owner's spots. Cancelled reservations count for neither.

    A reservation's earnings belong to the Košice date on which it starts.
    """
    current_time = (now or datetime.now(UTC)).astimezone(UTC)
    today = current_time.astimezone(LOCAL_ZONE).date()
    reservations = [
        reservation
        for reservation in await repository.get_owner_reservations()
        if reservation.state == "confirmed"
    ]
    rows = []
    for reservation in reservations:
        spot = await repository.get_by_id(reservation.spot_id)
        if spot is None:
            raise RuntimeError(f"Reservation {reservation.id}: spot is missing")
        contact = await repository.get_customer_contact(reservation.customer_id)
        rows.append(_owner_reservation(reservation, spot, contact, current_time))
    return OwnerOverviewRead(income=_income(reservations, today), reservations=rows)


async def list_spot_reservations(
    repository: SpotRepository,
    spot_id: int,
) -> list[SpotReservationRead]:
    """Confirmed reservations of one of the demo owner's spots, for the owner's availability calendar."""
    if not any(spot.id == spot_id for spot in await repository.get_owner_spots()):
        raise OwnerSpotNotFound
    return [
        SpotReservationRead(
            starts_at=reservation.starts_at.astimezone(LOCAL_ZONE),
            ends_at=reservation.ends_at.astimezone(LOCAL_ZONE),
            plate=reservation.vehicle_plate,
        )
        for reservation in await repository.get_owner_reservations()
        if reservation.spot_id == spot_id and reservation.state == "confirmed"
    ]


def _income(reservations: list[Reservation], today: date) -> OwnerIncomeRead:
    by_day: dict[date, float] = {}
    for reservation in reservations:
        day = reservation.starts_at.astimezone(LOCAL_ZONE).date()
        by_day[day] = by_day.get(day, 0.0) + reservation.owner_earnings

    def total(first: date) -> float:
        return round_money(sum(amount for day, amount in by_day.items() if first <= day <= today))

    days = [today - timedelta(days=offset) for offset in range(INCOME_DAYS - 1, -1, -1)]
    return OwnerIncomeRead(
        days=[IncomeDayRead(date=day, amount=round_money(by_day.get(day, 0.0))) for day in days],
        week_total=total(today - timedelta(days=today.weekday())),
        month_total=total(today.replace(day=1)),
    )


def _owner_reservation(
    reservation: Reservation,
    spot: Spot,
    contact: CustomerContact | None,
    now: datetime,
) -> OwnerReservationRead:
    phone_visible = now < reservation.ends_at + PHONE_VISIBLE_AFTER_END
    return OwnerReservationRead(
        id=reservation.id,
        spot_id=spot.id,
        starts_at=reservation.starts_at.astimezone(LOCAL_ZONE),
        ends_at=reservation.ends_at.astimezone(LOCAL_ZONE),
        earnings=reservation.owner_earnings,
        vehicle=VehicleRead(plate=reservation.vehicle_plate),
        customer=(
            CustomerRead(
                first_name=contact.first_name,
                last_initial=last_initial(contact.last_name),
                avatar_color=avatar_color(reservation.customer_id),
                phone=contact.phone if phone_visible else None,
            )
            if contact is not None
            else None
        ),
        spot_name=spot.name,
        address=spot.street_address,
        district=spot.district,
        city=spot.city,
        photos=list(spot.photos),
    )
