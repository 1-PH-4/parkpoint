// Price of a booking. Prices are numbers in code; the screens format them with lib/formatPrice.
// shortcut: the ParkPoint fee rate is a mock (12%, it gives the 0,30 € of the mockup for 1 h); the real rate is an open business
// decision (design.md, Open question 1). VAT is already inside the total.
const FEE_RATE = 0.12;
const VAT_RATE = 0.23;

const round = (value) => Math.round(value * 100) / 100;

// `startMin` and `endMin` are minutes; the end may pass 1440 (next day).
export function calcPrice(pricePerHour, startMin, endMin) {
    const hours = Math.max(0, endMin - startMin) / 60;
    const base = round(pricePerHour * hours);
    const fee = round(base * FEE_RATE);
    const total = round(base + fee);
    const vat = round(total * VAT_RATE / (1 + VAT_RATE));
    return { hours, base, fee, total, vat };
}
