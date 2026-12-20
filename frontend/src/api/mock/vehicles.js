// The customer's saved vehicles (mock). The first one is the default.
// Field names are provisional: there is no backend endpoint for vehicles yet, the team has to agree on them.
// card_gradient is the key of the card colour a vehicle without a photo gets (lib/cardGradient.js).
export const mockVehicles = [
    { id: 1, brand: "Lamborghini", model: "Huracán", plate: "KE 456 CD", color: "Modrá", year: 2016, photo: "/mock-images/car-lamborghini-huracan.jpg", card_gradient: "ocean", is_default: true },
    { id: 2, brand: "Volkswagen", model: "Tiguan", plate: "BA 123 AB", color: "Biela", year: 2022, photo: "/mock-images/car-volkswagen-tiguan.jpg", card_gradient: "slate", is_default: false },
];

// Development scenarios: "success", "empty", "error".
export const mockVehiclesMode = "success";
