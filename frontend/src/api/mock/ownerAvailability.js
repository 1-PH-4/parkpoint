// Availability calendar of the owner's spots, keyed by spot id (3 and 4, as in ownerSpots.js).
// The shape is exactly what GET /api/spots/{id}/availability returns:
//   weekly_windows: { mon..sun: {from,to} or null }   at most one window per weekday; a `to` earlier than `from` runs into the next day
//   one_off_windows: [{date,from,to}]                  only on a date whose weekday has no weekly window
//   blocked_dates: ["YYYY-MM-DD"]                      a block is the whole weekly window of that date, so it has no times
// The weekday windows match mock/spots.js, and the Monday ones cover the reservations in mockOwnerReservations.js.
const w = (from, to) => ({ from, to });

export const mockOwnerAvailability = {
    3: {
        weekly_windows: { mon: w("07:00", "16:00"), tue: w("07:00", "16:00"), wed: w("07:00", "16:00"), thu: w("07:00", "16:00"), fri: w("07:00", "14:00"), sat: w("09:00", "13:00"), sun: null },
        one_off_windows: [{ date: "2026-12-20", from: "10:00", to: "14:00" }],
        blocked_dates: ["2026-12-17"],
    },
    4: {
        weekly_windows: { mon: w("08:00", "15:30"), tue: w("08:00", "15:30"), wed: w("08:00", "12:00"), thu: w("08:00", "15:30"), fri: w("08:00", "15:30"), sat: w("17:00", "02:00"), sun: null },
        one_off_windows: [{ date: "2026-12-20", from: "09:00", to: "13:00" }],
        blocked_dates: ["2026-12-16"],
    },
};
