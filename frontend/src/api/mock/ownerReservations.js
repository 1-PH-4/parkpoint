// Reservations of the owner's spots, mostly for the day of MOCK_NOW; they repeat mock/spotCalendar.js. spot_id points to mockOwnerSpots (same ids as spots.js),
// so an owner screen never shows a reservation at a spot the owner does not list.
// vehicle has the shape of mockVehicles. customer shows only what the owner may see: the first name and the phone.
// earnings is the owner's share of this reservation. shortcut: price x hours, because the commission is still open
// (specification, open question 2); the server will send the real figure.
export const mockOwnerReservations = [
    {
        id: 1,
        spot_id: 1,
        starts_at: "2026-12-14T17:00:00+01:00",
        ends_at: "2026-12-14T18:00:00+01:00",
        earnings: 2.5,
        vehicle: { name: "Lamborghini Huracán", plate: "KE 412 BC", color: "Modrá", photo: "/mock-images/car-lamborghini-huracan.jpg" },
        customer: { first_name: "Marek", phone: "+421 900 123 456" },
    },
    {
        id: 2,
        spot_id: 6,
        starts_at: "2026-12-14T09:00:00+01:00",
        ends_at: "2026-12-14T10:30:00+01:00",
        earnings: 0.9,
        vehicle: { name: "Volkswagen Tiguan", plate: "KE 907 DH", color: "Biela", photo: "/mock-images/car-volkswagen-tiguan.jpg" },
        customer: { first_name: "Jana", phone: "+421 900 234 567" },
    },
    {
        id: 3,
        spot_id: 6,
        starts_at: "2026-12-14T13:00:00+01:00",
        ends_at: "2026-12-14T15:00:00+01:00",
        earnings: 1.2,
        vehicle: { name: "Škoda Fabia", plate: "KE 233 LM", color: "Červená", photo: "/mock-images/car-skoda-fabia.jpg" },
        customer: { first_name: "Peter", phone: "+421 900 345 678" },
    },
    {
        id: 4,
        spot_id: 1,
        starts_at: "2026-12-15T17:30:00+01:00",
        ends_at: "2026-12-15T18:30:00+01:00",
        earnings: 2.5,
        vehicle: { name: "Volkswagen Tiguan", plate: "KE 907 DH", color: "Biela", photo: "/mock-images/car-volkswagen-tiguan.jpg" },
        customer: { first_name: "Jana", phone: "+421 900 234 567" },
    },
];

// Development scenarios of the Prehľad screen: "ready", "empty", "error".
export const mockOwnerMode = "ready";
