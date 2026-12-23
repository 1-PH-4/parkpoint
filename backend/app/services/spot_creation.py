from app.domain.spot import DayAvailability, Spot, WeeklyAvailability
from app.repositories.spots import SpotRepository
from app.schemas.spot_creation import SpotCreate


async def create_spot(repository: SpotRepository, payload: SpotCreate) -> Spot:
    registered_provider_type = await repository.get_owner_provider_type()
    spot_id = await repository.get_next_id()
    windows = tuple(
        DayAvailability(
            day=day,
            starts_at=window.from_time,
            ends_at=window.to_time,
        )
        for day, window in payload.weekly_windows.items()
        if window is not None
    )
    status = "active" if registered_provider_type is not None else "pending"
    spot = Spot(
        id=spot_id,
        name=payload.name,
        latitude=payload.latitude,
        longitude=payload.longitude,
        address=payload.address,
        city=payload.city,
        description=payload.description,
        entry_code=payload.entry_code,
        price=payload.price,
        district=payload.district,
        spot_type=payload.spot_type,
        entry_method=payload.entry_method,
        max_vehicle_height_cm=payload.max_vehicle_height_cm,
        capacity=payload.capacity,
        provider_type=registered_provider_type,
        availability=WeeklyAvailability(windows=windows),
        photos=tuple(payload.photos),
        status=status,
    )
    await repository.save_owner_spot(spot)
    return spot
