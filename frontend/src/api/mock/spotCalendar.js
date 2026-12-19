// Mock only: what the weekly schedule does not say about one date. Keyed by spot id.
// one_off_windows: extra bookable windows on a date. blocks: times the owner blocked on a date.
// reservations: confirmed bookings of other customers. Dates are "YYYY-MM-DD", times "HH:MM".
export const mockSpotCalendar = {
    1: {
        one_off_windows: [{ date: "2026-12-17", from: "17:00", to: "19:00" }],
        blocks: [{ date: "2026-12-22", from: "17:00", to: "18:00" }],
        reservations: [{ date: "2026-12-15", from: "17:30", to: "18:30" }],
    },
    2: {
        one_off_windows: [],
        blocks: [{ date: "2026-12-16", from: "06:00", to: "22:00" }],
        reservations: [
            { date: "2026-12-14", from: "11:00", to: "13:00" },
            { date: "2026-12-15", from: "09:00", to: "10:30" },
        ],
    },
    // The owner's spots (ids 3 and 4). The reservations repeat mockOwnerReservations.js (the same day, times and plates),
    // so the owner calendar, Prehľad and the customer's booking form agree. `plate` is only for the owner screens.
    3: {
        one_off_windows: [{ date: "2026-12-20", from: "10:00", to: "14:00" }],
        blocks: [{ date: "2026-12-17", from: "07:00", to: "16:00" }],
        reservations: [{ date: "2026-12-14", from: "07:00", to: "12:00", plate: "KE 412 BC" }],
    },
    4: {
        one_off_windows: [{ date: "2026-12-19", from: "09:00", to: "13:00" }],
        blocks: [{ date: "2026-12-16", from: "08:00", to: "12:00" }],
        reservations: [
            { date: "2026-12-14", from: "08:00", to: "10:30", plate: "KE 907 DH" },
            { date: "2026-12-14", from: "13:00", to: "15:00", plate: "KE 233 LM" },
        ],
    },
};
