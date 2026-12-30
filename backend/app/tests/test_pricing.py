import pytest

from app.domain.pricing import booking_price, booking_price_cents

# The same table as frontend/tests/bookingPrice.test.js: change both together, so the price the customer saw is
# the price the server charges. (hourly price in cents, minutes, base, fee, total), all in cents. The fee is 12 %.
# Several cases are an exact half cent, which floats could round either way.
PRICE_CASES = [
    (15, 10, 3, 0, 3),  # 2.5 cents
    (30, 10, 5, 1, 6),
    (224, 30, 112, 13, 125),
    (3, 10, 1, 0, 1),  # 0.5 cent
    (125, 30, 63, 8, 71),  # 62.5 cents
    (250, 60, 250, 30, 280),  # the 0,30 EUR fee of the mockup
    (199, 90, 299, 36, 335),  # 298.5 cents
    (105, 30, 53, 6, 59),  # 52.5 cents
    (350, 150, 875, 105, 980),
    (1, 30, 1, 0, 1),  # 0.5 cent
    (200, 240, 800, 96, 896),  # 01:00-04:00 on 31. 10. 2027: 4 real hours (the clocks go back)
    (200, 120, 400, 48, 448),  # 01:00-04:00 on 28. 3. 2027: 2 real hours (the clocks go forward)
]


@pytest.mark.parametrize(("price", "minutes", "base", "fee", "total"), PRICE_CASES)
def test_booking_price_in_whole_cents_matches_the_frontend(price, minutes, base, fee, total) -> None:
    assert booking_price_cents(price, minutes) == (base, fee, total)


def test_booking_price_returns_euros() -> None:
    # 1.99 EUR/h for 90 minutes: base 2.985 EUR rounds half up to 2.99, the fee 0.36, the total 3.35.
    assert booking_price(1.99, 90) == (2.99, 3.35)
