from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.api.deps import get_spot_repository
from app.repositories.spots import SpotRepository
from app.schemas.nearby import NearbySpotQuery
from app.schemas.spot import NearbySpotResult
from app.services.nearby_spots import search_nearby_spots

router = APIRouter(prefix="/api/spots", tags=["spots"])


@router.get("/nearby", response_model=list[NearbySpotResult])
async def nearby_spots(
    query: Annotated[NearbySpotQuery, Query()],
    repository: Annotated[SpotRepository, Depends(get_spot_repository)],
) -> list[NearbySpotResult]:
    return await search_nearby_spots(repository, query)
