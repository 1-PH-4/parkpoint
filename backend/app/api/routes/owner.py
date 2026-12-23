from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.deps import get_spot_repository
from app.repositories.spots import SpotRepository
from app.schemas.owner import OwnerOverviewRead
from app.services.owner_reservations import get_owner_overview

router = APIRouter(prefix="/api/owner", tags=["owner"])


@router.get(
    "/overview",
    response_model=OwnerOverviewRead,
    description="Income (last seven days, this week, this month) and the reservations of the demo owner's spots.",
)
async def owner_overview(
    repository: Annotated[SpotRepository, Depends(get_spot_repository, scope="function")],
) -> OwnerOverviewRead:
    return await get_owner_overview(repository)
