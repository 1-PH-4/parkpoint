from datetime import datetime

from pydantic import BaseModel


class PredictionCell(BaseModel):
    position: tuple[float, float]  # longitude, latitude of the centre of the cell
    taken: float  # 0 = usually free, 1 = usually taken
    confidence: float  # 0 to 1, how much history is behind the number


class AvailabilityPrediction(BaseModel):
    at: datetime
    is_day_off: bool  # a weekend or a Slovak holiday
    cell_size: tuple[float, float]  # degrees of longitude and latitude
    trained_at: datetime
    cells: list[PredictionCell]  # places without enough history are missing
