from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Request

from app.schemas.prediction import AvailabilityPrediction
from app.services.availability_prediction import (
    PredictionTimeError,
    predict_availability,
)

router = APIRouter(prefix="/api/predictions", tags=["predictions"])


# Not async: the calculation would block the other requests in the event loop.
@router.get("/availability", response_model=AvailabilityPrediction)
def availability_prediction(
    request: Request,
    at: Annotated[
        datetime | None, Query(description="ISO 8601 with an offset, default now")
    ] = None,
) -> AvailabilityPrediction:
    model = getattr(request.app.state, "availability_model", None)
    if model is None:
        raise HTTPException(status_code=503, detail="Prediction model is not trained")
    try:
        return predict_availability(model, at)
    except PredictionTimeError as error:
        raise HTTPException(status_code=422, detail=str(error)) from None
