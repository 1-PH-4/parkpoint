from datetime import date as Date
from datetime import time

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_serializer,
    model_validator,
)

from app.domain.spot import Weekday
from app.schemas.spot import WeeklyWindowPublic

ALL_DAY = time(0, 0)


def validate_window_times(from_time: time, to_time: time) -> None:
    """Shared rule for weekly and one-off windows.

    Times use 30-minute steps. An end before the start continues into the next day. Start and end may be
    equal only for "00:00" to "00:00", which means the whole calendar day.
    """
    for value in (from_time, to_time):
        if value.minute % 30 or value.second or value.microsecond:
            raise ValueError("Window times must use 30-minute steps")
    if from_time == to_time and from_time != ALL_DAY:
        raise ValueError("Window start and end must differ, except 00:00 to 00:00 for a whole day")


class WindowFields(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    from_time: time = Field(alias="from")
    to_time: time = Field(alias="to")

    @model_validator(mode="after")
    def validate_half_hour_window(self) -> "WindowFields":
        validate_window_times(self.from_time, self.to_time)
        return self

    @field_serializer("from_time", "to_time")
    def serialize_time(self, value: time) -> str:
        return value.strftime("%H:%M")


class WeeklyWindowWrite(WindowFields):
    day: Weekday


class WeeklyScheduleWrite(BaseModel):
    model_config = ConfigDict(extra="forbid")

    windows: list[WeeklyWindowWrite]

    @model_validator(mode="after")
    def validate_one_window_per_day(self) -> "WeeklyScheduleWrite":
        # The last enabled day cannot be switched off; the owner pauses the spot instead (specification 32a).
        if not self.windows:
            raise ValueError("At least one weekly window is required")
        days = [window.day for window in self.windows]
        if len(days) != len(set(days)):
            raise ValueError("A weekday can have at most one window")
        return self


class OneOffWindowWrite(WindowFields):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    date: Date


class OneOffWindowRead(WindowFields):
    date: Date


class AvailabilityCalendarRead(BaseModel):
    weekly_windows: dict[Weekday, WeeklyWindowPublic | None]
    one_off_windows: list[OneOffWindowRead]
    blocked_dates: list[Date]
