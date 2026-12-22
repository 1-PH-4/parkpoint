from app.models.booking import Booking
from app.models.parking_prediction import ParkingPredictionData
from app.models.spot import (
    Spot,
    SpotAvailabilityOverride,
    SpotPhoto,
    SpotWeeklyWindow,
)
from app.models.user import User
from app.models.vehicle import Vehicle

__all__ = [
    "Booking",
    "ParkingPredictionData",
    "Spot",
    "SpotAvailabilityOverride",
    "SpotPhoto",
    "SpotWeeklyWindow",
    "User",
    "Vehicle",
]
