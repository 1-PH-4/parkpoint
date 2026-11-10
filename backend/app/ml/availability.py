from datetime import datetime

from .models import ParkingPlace, as_utc


def private_is_available(
    place: ParkingPlace,
    arrival_at: datetime,
    departure_at: datetime | None = None,
) -> bool:
    start = as_utc(arrival_at)

    end = (
        as_utc(departure_at)
        if departure_at is not None
        else None
    )

    if end is not None and end <= start:
        raise ValueError("Odchod musi byt po prichode.")

    if not place.enabled:
        return False

    # Spojime prekryvajuce sa a nadvazujuce okna majitela.
    merged = []

    for window in sorted(
        place.owner_windows,
        key=lambda w: w.start,
    ):
        if merged and window.start <= merged[-1][1]:
            merged[-1] = (
                merged[-1][0],
                max(merged[-1][1], window.end),
            )
        else:
            merged.append((window.start, window.end))

    if end is None:
        # Bez odchodu kontrolujeme iba jeden okamih.
        covered = any(
            a <= start < b
            for a, b in merged
        )

        blocked = any(
            r.start <= start < r.end
            for r in place.blocking_reservations
        )
    else:
        # S odchodom kontrolujeme cely pobyt.
        covered = any(
            a <= start and end <= b
            for a, b in merged
        )

        blocked = any(
            start < r.end and end > r.start
            for r in place.blocking_reservations
        )

    return covered and not blocked