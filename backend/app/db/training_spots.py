"""Mock parking spots in Slovak cities for the availability-prediction training data.

Pure Python with no database access. Every spot is placed in a real district, a few
hundred meters around its centre. The street names are illustrative: a street may not
exist in that exact district, and the house numbers are made up.
"""

import datetime as dt
import random
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Area:
    city: str
    district: str
    # "centre", "estate" or "outskirts": the daily demand pattern, see DEMAND in
    # app/db/prediction_data.py.
    kind: str
    latitude: float
    longitude: float
    streets: tuple[str, ...]
    spots: int  # how many spots of the plan are here


AREAS = (
    Area(
        "Košice",
        "Staré Mesto",
        "centre",
        48.7208,
        21.2575,
        ("Hlavná", "Mlynská", "Štúrova", "Alžbetina", "Kováčska", "Moyzesova"),
        6,
    ),
    Area(
        "Košice",
        "Sever",
        "centre",
        48.7344,
        21.2508,
        ("Trieda SNP", "Watsonova", "Rastislavova", "Tolstého"),
        3,
    ),
    Area(
        "Košice",
        "Západ",
        "centre",
        48.7199,
        21.2287,
        ("Moyzesova", "Americká trieda", "Mojmírova"),
        3,
    ),
    Area(
        "Košice",
        "Terasa",
        "estate",
        48.7124,
        21.2402,
        ("Hemerkova", "Rovníková", "Jazdecká", "Hlinkova"),
        4,
    ),
    Area(
        "Košice",
        "KVP",
        "estate",
        48.7058,
        21.2266,
        ("Wuppertálska", "Jenisejská", "Moskovská"),
        4,
    ),
    Area(
        "Košice",
        "Juh",
        "estate",
        48.6984,
        21.2633,
        ("Južná trieda", "Ďumbierska", "Jahodná"),
        4,
    ),
    Area(
        "Košice",
        "Nad jazerom",
        "estate",
        48.7075,
        21.2816,
        ("Zuzkin park", "Hradová", "Poľná"),
        3,
    ),
    Area(
        "Košice",
        "Ťahanovce",
        "estate",
        48.754,
        21.2985,
        ("Ťahanovské riadky", "Bukovecká", "Toryská"),
        2,
    ),
    Area(
        "Košice",
        "Furča",
        "estate",
        48.7535,
        21.2689,
        ("Furčianska", "Ružová", "Jarná"),
        2,
    ),
    Area(
        "Košice",
        "Krásna",
        "outskirts",
        48.6725,
        21.3188,
        ("Krásna", "Ludvika Svobodu", "Ľudová"),
        1,
    ),
    Area(
        "Košice",
        "Barca",
        "outskirts",
        48.673,
        21.252,
        ("Barca", "Rastislavova", "Lúčna"),
        2,
    ),
    Area(
        "Košice",
        "Šebastovce",
        "outskirts",
        48.6826,
        21.2921,
        ("Šebastovce", "Pri trati", "Dlhá"),
        1,
    ),
    Area(
        "Košice",
        "Pereš",
        "outskirts",
        48.729,
        21.213,
        ("Pereš", "Nižná", "Pri háji"),
        1,
    ),
    Area(
        "Košice",
        "Košická Nová Ves",
        "outskirts",
        48.744,
        21.284,
        ("Nová Ves", "Hlavná", "Cintorínska"),
        2,
    ),
    Area(
        "Košice",
        "Kavečany",
        "outskirts",
        48.7639,
        21.225,
        ("Kavečany", "Lesná", "Zelená"),
        1,
    ),
    Area(
        "Košice",
        "Šaca",
        "outskirts",
        48.648,
        21.202,
        ("Šaca", "Železiarenská", "Gagarinova"),
        1,
    ),
    Area(
        "Bratislava",
        "Staré Mesto",
        "centre",
        48.144,
        17.112,
        ("Obchodná", "Dunajská", "Grösslingová"),
        3,
    ),
    Area(
        "Bratislava",
        "Petržalka",
        "estate",
        48.113,
        17.111,
        ("Znievska", "Budatínska", "Romanova"),
        3,
    ),
    Area("Trnava", "Centrum", "centre", 48.3774, 17.5883, ("Hlavná", "Štefánikova"), 2),
    Area("Trnava", "Družba", "estate", 48.385, 17.575, ("Starohájska", "Mozartova"), 2),
    Area(
        "Nitra",
        "Staré mesto",
        "centre",
        48.311,
        18.087,
        ("Štefánikova trieda", "Farská"),
        2,
    ),
    Area(
        "Nitra",
        "Klokočina",
        "estate",
        48.299,
        18.064,
        ("Hviezdoslavova trieda", "Benkova"),
        2,
    ),
    Area(
        "Trenčín", "Stred", "centre", 48.893, 18.04, ("Palackého", "Hviezdoslavova"), 2
    ),
    Area("Trenčín", "Juh", "estate", 48.878, 18.042, ("Východná", "Halalovka"), 2),
    Area(
        "Žilina", "Staré mesto", "centre", 49.2231, 18.7394, ("Národná", "Hodžova"), 2
    ),
    Area("Žilina", "Vlčince", "estate", 49.213, 18.76, ("Obchodná", "Tulská"), 2),
    Area(
        "Banská Bystrica", "Centrum", "centre", 48.7363, 19.1462, ("Dolná", "Horná"), 2
    ),
    Area(
        "Banská Bystrica",
        "Sásová",
        "estate",
        48.76,
        19.154,
        ("Rudohorská", "Tatranská"),
        2,
    ),
    Area("Prešov", "Staré Mesto", "centre", 48.9984, 21.24, ("Hlavná", "Jarková"), 2),
    Area(
        "Prešov", "Sekčov", "estate", 49.001, 21.265, ("Sibírska", "Martina Benku"), 2
    ),
)
# One area per spot, Košice first: spot i is in PLAN[i % len(PLAN)].
PLAN = tuple(area for area in AREAS for _ in range(area.spots))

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
    city: str
    district: str
    kind: str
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


def make_spots(count: int = len(PLAN), seed: int = 42) -> list[SpotDraft]:
    """`count` spots spread over the areas by PLAN, the same for the same seed."""
    rng = random.Random(f"spots-{seed}")
    spots = []
    for index in range(count):
        area = PLAN[index % len(PLAN)]
        kind = area.kind
        business = rng.random() < BUSINESS_SHARE[kind]
        covered = business or rng.random() < 0.3
        street = rng.choice(area.streets)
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
                city=area.city,
                district=area.district,
                kind=kind,
                address=f"{street} {rng.randint(1, 60)}, {area.city}",
                latitude=round(area.latitude + rng.uniform(-0.003, 0.003), 6),
                longitude=round(area.longitude + rng.uniform(-0.0045, 0.0045), 6),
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
