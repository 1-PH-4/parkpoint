"""Slovak days off, so the model can tell a holiday from a normal workday.

Only days when most people do not work matter for parking, not every public
holiday: 1 September, 28 October and 17 November are still holidays, but people
work on them (Act 241/1993, § 2(3) and § 4b). If the law changes, change it here.
"""

import datetime as dt
from functools import lru_cache

# (month, day) of the fixed days off that apply in every year.
FIXED_DAYS_OFF = (
    (1, 1),  # Day of the Establishment of the Slovak Republic
    (1, 6),  # Epiphany
    (5, 1),  # Labour Day
    (5, 8),  # Victory over Fascism Day
    (7, 5),  # Saints Cyril and Methodius
    (8, 29),  # Slovak National Uprising
    (9, 15),  # Our Lady of Sorrows
    (11, 1),  # All Saints' Day
    (12, 24),  # Christmas Eve
    (12, 25),  # Christmas Day
    (12, 26),  # St. Stephen's Day
)
# Days off only up to this year; people work on them since.
ENDED_DAYS_OFF = {(9, 1): 2024, (11, 17): 2024}
# Days off that were working days in one year only.
SUSPENDED_DAYS_OFF = {2026: {(5, 8), (9, 15)}}


def easter_sunday(year: int) -> dt.date:
    """Easter Sunday by the anonymous Gregorian algorithm."""
    a = year % 19
    b, c = divmod(year, 100)
    d, e = divmod(b, 4)
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = divmod(c, 4)
    ell = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * ell) // 451
    month, day = divmod(h + ell - 7 * m + 114, 31)
    return dt.date(year, month, day + 1)


@lru_cache(maxsize=32)
def holidays_of(year: int) -> frozenset[dt.date]:
    """The days off of one year, without ordinary weekends."""
    days = set(FIXED_DAYS_OFF) - SUSPENDED_DAYS_OFF.get(year, set())
    days |= {day for day, last_year in ENDED_DAYS_OFF.items() if year <= last_year}
    easter = easter_sunday(year)
    moving = {easter - dt.timedelta(days=2), easter + dt.timedelta(days=1)}
    return frozenset({dt.date(year, *day) for day in days} | moving)


def is_holiday(day: dt.date) -> bool:
    return day in holidays_of(day.year)


def is_day_off(day: dt.date) -> bool:
    return day.weekday() >= 5 or is_holiday(day)


def is_bridge_day(day: dt.date) -> bool:
    """A workday between two days off, which many people take off as well."""
    one = dt.timedelta(days=1)
    return not is_day_off(day) and is_day_off(day - one) and is_day_off(day + one)
