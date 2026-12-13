import calendar
from datetime import date, datetime, timedelta, tzinfo
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


class _BratislavaFallback(tzinfo):
    def _last_sunday(self, year: int, month: int) -> date:
        last_day = calendar.monthrange(year, month)[1]
        final_date = date(year, month, last_day)
        return final_date - timedelta(days=(final_date.weekday() + 1) % 7)

    def _is_daylight_time(self, value: datetime) -> bool:
        march_transition = self._last_sunday(value.year, 3)
        october_transition = self._last_sunday(value.year, 10)

        if 3 < value.month < 10:
            return True
        if value.month < 3 or value.month > 10:
            return False
        if value.month == 3:
            if value.day != march_transition.day:
                return value.day > march_transition.day
            return value.hour >= 3 or (value.hour == 2 and value.fold == 1)
        if value.day != october_transition.day:
            return value.day < october_transition.day
        return value.hour < 2 or (value.hour == 2 and value.fold == 0)

    def utcoffset(self, value: datetime | None) -> timedelta:
        if value is not None and self._is_daylight_time(value):
            return timedelta(hours=2)
        return timedelta(hours=1)

    def dst(self, value: datetime | None) -> timedelta:
        if value is not None and self._is_daylight_time(value):
            return timedelta(hours=1)
        return timedelta(0)

    def tzname(self, value: datetime | None) -> str:
        return "CEST" if value is not None and self._is_daylight_time(value) else "CET"

    def fromutc(self, value: datetime) -> datetime:
        if value.tzinfo is not self:
            raise ValueError("fromutc requires a datetime with this timezone")

        utc_value = value.replace(tzinfo=None)
        daylight_start = datetime.combine(
            self._last_sunday(utc_value.year, 3),
            datetime.min.time(),
        ) + timedelta(hours=1)
        daylight_end = datetime.combine(
            self._last_sunday(utc_value.year, 10),
            datetime.min.time(),
        ) + timedelta(hours=1)
        is_daylight = daylight_start <= utc_value < daylight_end
        local_value = utc_value + timedelta(hours=2 if is_daylight else 1)
        fold = int(daylight_end <= utc_value < daylight_end + timedelta(hours=1))
        return local_value.replace(tzinfo=self, fold=fold)


def bratislava_timezone() -> tzinfo:
    try:
        return ZoneInfo("Europe/Bratislava")
    except ZoneInfoNotFoundError:
        # Windows Python may have no IANA timezone database installed.
        return _BratislavaFallback()
