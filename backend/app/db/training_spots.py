"""Mock parking spots in Košice for the availability-prediction training data.

Pure Python with no database access. Every spot is placed in a real district of
Košice, a few hundred meters around its centre, so all coordinates are inside
the city. The street names are illustrative: a street may not exist in that
exact district, and the house numbers are made up.
"""

import datetime as dt
import random
from dataclasses import dataclass, field

# Košice lies roughly inside this box. The tests check every spot against it.
KOSICE_LAT = (48.62, 48.80)
KOSICE_LON = (21.15, 21.36)

# district -> (kind, latitude, longitude, streets, number of spots in the plan)
# The kind decides the daily demand pattern, see app/db/prediction_data.py.
DISTRICTS = {
    "Staré Mesto": (
        "centre",
        48.7208,
        21.2575,
        ("Hlavná", "Mlynská", "Štúrova", "Alžbetina", "Kováčska", "Moyzesova"),
        6,
    ),
    "Sever": (
        "centre",
        48.7344,
        21.2508,
        ("Trieda SNP", "Watsonova", "Rastislavova", "Tolstého"),
        3,
    ),
    "Západ": (
        "centre",
        48.7199,
        21.2287,
        ("Moyzesova", "Americká trieda", "Mojmírova"),
        3,
    ),
    "Terasa": (
        "estate",
        48.7124,
        21.2402,
        ("Hemerkova", "Rovníková", "Jazdecká", "Hlinkova"),
        4,
    ),
    "KVP": ("estate", 48.7058, 21.2266, ("Wuppertálska", "Jenisejská", "Moskovská"), 4),
    "Juh": ("estate", 48.6984, 21.2633, ("Južná trieda", "Ďumbierska", "Jahodná"), 4),
    "Nad jazerom": ("estate", 48.7075, 21.2816, ("Zuzkin park", "Hradová", "Poľná"), 3),
    "Ťahanovce": (
        "estate",
        48.7540,
        21.2985,
        ("Ťahanovské riadky", "Bukovecká", "Toryská"),
        2,
    ),
    "Furča": ("estate", 48.7535, 21.2689, ("Furčianska", "Ružová", "Jarná"), 2),
    "Krásna": (
        "outskirts",
        48.6725,
        21.3188,
        ("Krásna", "Ludvika Svobodu", "Ľudová"),
        1,
    ),
    "Barca": ("outskirts", 48.6730, 21.2520, ("Barca", "Rastislavova", "Lúčna"), 2),
    "Šebastovce": (
        "outskirts",
        48.6826,
        21.2921,
        ("Šebastovce", "Pri trati", "Dlhá"),
        1,
    ),
    "Pereš": ("outskirts", 48.7290, 21.2130, ("Pereš", "Nižná", "Pri háji"), 1),
    "Košická Nová Ves": (
        "outskirts",
        48.7440,
        21.2840,
        ("Nová Ves", "Hlavná", "Cintorínska"),
        2,
    ),
    "Kavečany": ("outskirts", 48.7639, 21.2250, ("Kavečany", "Lesná", "Zelená"), 1),
    "Šaca": ("outskirts", 48.6480, 21.2020, ("Šaca", "Železiarenská", "Gagarinova"), 1),
}
# The same plan, one district per spot. Spot i of the dataset uses PLAN[i % 40].
PLAN = tuple(name for name, (*_, n) in DISTRICTS.items() for _ in range(n))

# Share of spots that are business garages, per kind of district.
BUSINESS_SHARE = {"centre": 0.5, "estate": 0.3, "outskirts": 0.1}
# Mean price per hour before the spot's own variation.
BASE_PRICE = {"centre": 2.4, "estate": 1.1, "outskirts": 0.7}

PHOTOS = tuple(
    f"/mock-images/spot-{n:02d}.jpg"
    for n in (2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 17, 18, 19, 20)
)
DESCRIPTIONS = {
    "free": "Vjazd je voľný, miesto je označené číslom.",
    "code": "Vjazd je cez bránu na kód, miesto je prvé vľavo.",
    "key_or_chip": "Vjazd je na kľúč alebo čip, miesto je pri plote.",
    "barrier": "Vjazd je cez závoru, miesto je v prízemí garáže.",
    "doorman": "Pri vjazde je vrátnik, povie vám, kde zaparkovať.",
}

Window = tuple[dt.time, dt.time]
MIDNIGHT = dt.time(0, 0)


@dataclass(frozen=True)
class SpotDraft:
    key: int  # 1, 2, 3, ... The database gives the real id.
    name: str
    district: str
    address: str
    latitude: float
    longitude: float
    spot_type: str  # "outdoor" or "covered"
    entry_method: str
    entry_code: str | None
    max_vehicle_height_cm: int | None
    capacity: int
    price: float  # per hour
    provider_type: str  # "business" or "private", decides the owner
    status: str  # "active" or "paused"
    description: str
    photo: str
    # Monday is 0. A missing day is not offered. 00:00 to 00:00 is the whole day,
    # an end before the start continues into the next day.
    windows: dict[int, Window] = field(default_factory=dict)

    @property
    def kind(self) -> str:
        return DISTRICTS[self.district][0]


def _t(hhmm: str) -> dt.time:
    return dt.time(int(hhmm[:2]), int(hhmm[3:]))


def _windows(rng: random.Random, kind: str, business: bool) -> dict[int, Window]:
    """The weekly rhythm of a spot: when its owner is away and it can be rented."""
    week, weekend = range(5), range(5, 7)
    if business:
        if rng.random() < 0.25:  # open round the clock
            return {day: (MIDNIGHT, MIDNIGHT) for day in range(7)}
        return {
            **{day: (_t("06:00"), _t("22:00")) for day in week},
            **{day: (_t("08:00"), _t("20:00")) for day in weekend},
        }
    pick = rng.random()
    if kind == "outskirts" and pick < 0.5:  # weekend trips
        return {day: (_t("09:00"), _t("20:00")) for day in weekend}
    if pick < 0.5 or kind == "outskirts":  # the owner is at work
        return {day: (_t("08:00"), _t("17:00")) for day in week}
    if pick < 0.8:  # the owner is home only in the evening, so nights are free
        return {
            **{day: (_t("18:00"), _t("07:00")) for day in week},
            **{day: (MIDNIGHT, MIDNIGHT) for day in weekend},
        }
    return {day: (_t("07:00"), _t("22:00")) for day in range(7)}


def make_spots(count: int, seed: int = 42) -> list[SpotDraft]:
    """`count` spots spread over the districts by PLAN, the same for the same seed."""
    rng = random.Random(f"spots-{seed}")
    spots = []
    for index in range(count):
        district = PLAN[index % len(PLAN)]
        kind, lat, lon, streets, _ = DISTRICTS[district]
        business = rng.random() < BUSINESS_SHARE[kind]
        covered = business or rng.random() < 0.3
        street = rng.choice(streets)
        capacity = rng.randint(3, 8) if business else rng.choice((1, 1, 1, 2))
        entry = (
            rng.choice(("barrier", "barrier", "doorman"))
            if business
            else rng.choice(("free", "code", "key_or_chip"))
        )
        price = BASE_PRICE[kind] * rng.uniform(0.8, 1.25) * (1.25 if covered else 1.0)
        spots.append(
            SpotDraft(
                key=index + 1,
                name=f"{'Garáž' if covered else 'Parkovanie'} {street}",
                district=district,
                address=f"{street} {rng.randint(1, 60)}, Košice",
                latitude=round(lat + rng.uniform(-0.003, 0.003), 6),
                longitude=round(lon + rng.uniform(-0.0045, 0.0045), 6),
                spot_type="covered" if covered else "outdoor",
                entry_method=entry,
                entry_code=f"{rng.randint(0, 9999):04d}" if entry == "code" else None,
                max_vehicle_height_cm=rng.choice((190, 200, 210)) if covered else None,
                capacity=capacity,
                price=round(price, 1),
                provider_type="business" if business else "private",
                status="paused" if index % 20 == 19 else "active",
                description=DESCRIPTIONS[entry],
                photo=PHOTOS[index % len(PHOTOS)],
                windows=_windows(rng, kind, business),
            )
        )
    return spots
