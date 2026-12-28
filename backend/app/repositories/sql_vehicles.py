"""VehicleRepository on PostgreSQL (DATA_SOURCE=db).

The repository never commits: the caller owns the transaction (one per request,
see app/api/deps.py). lock() locks the user's row, so two requests that change
the same user's vehicles run one after the other.
"""

from sqlalchemy import delete, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.vehicle import Vehicle, VehicleFields
from app.models import User as UserRow
from app.models import Vehicle as VehicleRow


def _to_vehicle(row: VehicleRow) -> Vehicle:
    return Vehicle(
        id=row.id,
        fields=VehicleFields(
            brand=row.brand,
            model=row.model,
            plate=row.plate,
            color=row.color or "",
            year=row.year,
            photo=row.photo_url,
        ),
        is_default=row.is_default,
    )


def _write_fields(row: VehicleRow, fields: VehicleFields) -> None:
    row.brand = fields.brand
    row.model = fields.model
    row.plate = fields.plate
    row.color = fields.color
    row.year = fields.year
    row.photo_url = fields.photo


class SqlVehicleRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def lock(self, user_id: int) -> None:
        await self._session.execute(
            select(UserRow.id).where(UserRow.id == user_id).with_for_update()
        )

    async def _row(self, user_id: int, vehicle_id: int) -> VehicleRow:
        return (
            await self._session.execute(
                select(VehicleRow).where(
                    VehicleRow.id == vehicle_id,
                    VehicleRow.user_id == user_id,
                )
            )
        ).scalar_one()

    async def list(self, user_id: int) -> list[Vehicle]:
        rows = await self._session.scalars(
            select(VehicleRow).where(VehicleRow.user_id == user_id).order_by(VehicleRow.id)
        )
        return [_to_vehicle(row) for row in rows]

    async def add(self, user_id: int, fields: VehicleFields, is_default: bool) -> Vehicle:
        row = VehicleRow(user_id=user_id, is_default=is_default)
        _write_fields(row, fields)
        self._session.add(row)
        await self._session.flush()
        return _to_vehicle(row)

    async def update(self, user_id: int, vehicle_id: int, fields: VehicleFields) -> Vehicle:
        row = await self._row(user_id, vehicle_id)
        _write_fields(row, fields)
        await self._session.flush()
        return _to_vehicle(row)

    async def set_default(self, user_id: int, vehicle_id: int) -> None:
        # The old default goes first: uq_vehicles_one_default_per_user allows one at a time.
        await self._session.execute(
            update(VehicleRow)
            .where(
                VehicleRow.user_id == user_id,
                VehicleRow.is_default,
                VehicleRow.id != vehicle_id,
            )
            .values(is_default=False)
        )
        await self._session.execute(
            update(VehicleRow)
            .where(VehicleRow.user_id == user_id, VehicleRow.id == vehicle_id)
            .values(is_default=True)
        )
        # Rows already loaded in this session must not keep the old value.
        self._session.expire_all()

    async def delete(self, user_id: int, vehicle_id: int) -> None:
        await self._session.execute(
            delete(VehicleRow).where(
                VehicleRow.user_id == user_id,
                VehicleRow.id == vehicle_id,
            )
        )
