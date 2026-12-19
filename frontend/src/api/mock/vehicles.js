// The customer's saved vehicles (mock). The first one is the default.
export const mockVehicles = [
    { id: 1, name: "Lamborghini Huracán", plate: "KE 456 CD", color: "Modrá", photo: "/mock-images/car-lamborghini-huracan.jpg", is_default: true },
    { id: 2, name: "Volkswagen Tiguan", plate: "BA 123 AB", color: "Biela", photo: "/mock-images/car-volkswagen-tiguan.jpg", is_default: false },
];

// Development scenarios: "success", "empty", "error".
export const mockVehiclesMode = "success";
