// Price of a booking. Prices are numbers in code; the screens format them with lib/formatPrice.
// shortcut: the ParkPoint fee rate is a mock (12%, it gives the 0,30 € of the mockup for 1 h); the real rate is an open business
// decision (design.md, Open question 1). VAT is already inside the total.
const FEE_PERCENT = 12;
const VAT_PERCENT = 23;

// Whole cents only, so an exact half cent always rounds up. Floats cannot do that: 2.5 cents may be stored as 2.4999...
// The server (backend/app/domain/pricing.py) uses the same formula, so both sides get the same cents.
const divideHalfUp = (numerator, denominator) => Math.floor((2 * numerator + denominator) / (2 * denominator));

// `minutes` is the real length of the booking (lib/formatDate termMinutes), as booking_price on the server.
export function calcPrice(pricePerHour, minutes) {
    minutes = Math.max(0, minutes);
    // Spot prices are whole cents, so Math.round only removes the float error of price * 100.
    const base = divideHalfUp(Math.round(pricePerHour * 100) * minutes, 60);
    const fee = divideHalfUp(base * FEE_PERCENT, 100);
    const total = base + fee;
    const vat = divideHalfUp(total * VAT_PERCENT, 100 + VAT_PERCENT);
    return { hours: minutes / 60, base: base / 100, fee: fee / 100, total: total / 100, vat: vat / 100 };
}
