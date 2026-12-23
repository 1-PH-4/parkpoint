import math

# Mock ParkPoint fee, the same rate as FEE_RATE in frontend/src/lib/bookingPrice.js. The real rate is an open
# business decision (specification, open point 2). VAT is already inside the total.
PARKPOINT_FEE_RATE = 0.12


def round_money(value: float) -> float:
    # Half up, like Math.round(value * 100) / 100 in bookingPrice.js. Python's round() rounds half to even
    # (round(0.625, 2) == 0.62), which would make the backend price differ from the one the customer saw.
    return math.floor(value * 100 + 0.5) / 100


def booking_price(hourly_price: float, hours: float) -> tuple[float, float]:
    """Return (owner_earnings, amount): the spot price for the hours, and the total with the ParkPoint fee."""
    base = round_money(hourly_price * hours)
    fee = round_money(base * PARKPOINT_FEE_RATE)
    return base, round_money(base + fee)
