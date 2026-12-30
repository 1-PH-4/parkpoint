import math

# Mock ParkPoint fee, the same as FEE_PERCENT in frontend/src/lib/bookingPrice.js. The real rate is an open
# business decision (specification, open point 2). VAT is already inside the total.
PARKPOINT_FEE_PERCENT = 12


def round_money(value: float) -> float:
    # For sums of amounts that are already whole cents (the owner's income): it only removes the float error
    # of the sum. A booking price is computed in whole cents by booking_price_cents instead.
    return math.floor(value * 100 + 0.5) / 100


def _divide_half_up(numerator: int, denominator: int) -> int:
    # Whole numbers only, so an exact half cent always rounds up. Floats cannot do that: 2.5 cents may be stored
    # as 2.4999... and become 2 on one side and 3 on the other.
    return (2 * numerator + denominator) // (2 * denominator)


def booking_price_cents(hourly_price_cents: int, minutes: int) -> tuple[int, int, int]:
    """Return (base, fee, total) in cents, the same formula as calcPrice in frontend/src/lib/bookingPrice.js."""
    base = _divide_half_up(hourly_price_cents * minutes, 60)
    fee = _divide_half_up(base * PARKPOINT_FEE_PERCENT, 100)
    return base, fee, base + fee


def booking_price(hourly_price: float, minutes: int) -> tuple[float, float]:
    """Return (owner_earnings, amount) in euros: the spot price for the minutes, and the total with the ParkPoint fee."""
    # Spot prices are whole cents (spots.price_per_hour), so round() only removes the float error of price * 100.
    base, _, total = booking_price_cents(round(hourly_price * 100), minutes)
    return base / 100, total / 100
