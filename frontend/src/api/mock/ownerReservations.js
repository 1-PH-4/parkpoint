// Reservations of the owner's spots, for the day of MOCK_NOW. spot_id points to mockOwnerSpots,
// so an owner screen never shows a reservation at an address the owner does not list.
export const mockOwnerReservations = [
    {
        id: 1,
        spot_id: 1,
        license_plate: "KE 412 BC",
        starts_at: "2026-11-26T07:00:00+01:00",
        ends_at: "2026-11-26T12:00:00+01:00",
    },
    {
        id: 2,
        spot_id: 2,
        license_plate: "KE 907 DH",
        starts_at: "2026-11-26T08:00:00+01:00",
        ends_at: "2026-11-26T10:30:00+01:00",
    },
    {
        id: 3,
        spot_id: 2,
        license_plate: "KE 233 LM",
        starts_at: "2026-11-26T17:00:00+01:00",
        ends_at: "2026-11-26T20:00:00+01:00",
    },
];
