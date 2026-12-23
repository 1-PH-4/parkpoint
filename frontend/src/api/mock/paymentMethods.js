// The customer's saved payment methods (mock): only what the app may keep of a card, never the full number or the CVV.
// brand is a key (visa or mastercard); the name shown comes from strings.js.
// Field names are provisional: there is no backend endpoint for payment methods yet, the team has to agree on them
// (the real app gets them from Stripe: brand, last4, expiry).
// card_gradient is the key of the card colour (lib/cardGradient.js); the two cards of the mockup keep their drawn colours ("card-black", "card-charcoal"), which are not in the random pool.
export const mockPaymentMethods = [
    { id: 1, brand: "visa", last4: "4242", expiry: "08/28", card_gradient: "card-black", is_default: true },
    { id: 2, brand: "mastercard", last4: "8817", expiry: "03/27", card_gradient: "card-charcoal", is_default: false },
];

// Development scenarios: "success", "empty", "error".
export const mockPaymentMethodsMode = "success";
