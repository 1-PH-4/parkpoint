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


class WindowFields(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    from_time: time = Field(alias="from")
    to_time: time = Field(alias="to")

    @model_validator(mode="after")
    def validate_half_hour_window(self) -> "WindowFields":
        for value in (self.from_time, self.to_time):
            if value.minute % 30 or value.second or value.microsecond:
                raise ValueError("Window times must use 30-minute steps")
        if self.from_time == self.to_time:
            raise ValueError("Window start and end must differ")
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
