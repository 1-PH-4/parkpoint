// Availability calendar of the owner's spots, keyed by spot id (1 and 6, the same spots as in ownerSpots.js).
// The shape is exactly what GET /api/spots/{id}/availability returns:
//   weekly_windows: { mon..sun: {from,to} or null }   at most one window per weekday; a `to` earlier than `from` runs into the next day
//   one_off_windows: [{date,from,to}]                  only on a date whose weekday has no weekly window
//   blocked_dates: ["YYYY-MM-DD"]                      a block is the whole weekly window of that date, so it has no times
// The weekly windows are the ones of the spot in spots.js; the Monday ones cover the reservations in mockOwnerReservations.js.
const w = (from, to) => ({ from, to });

export const mockOwnerAvailability = {
    1: {
        weekly_windows: { mon: w("17:00", "18:00"), tue: w("17:00", "19:00"), wed: w("17:00", "02:00"), thu: null, fri: null, sat: null, sun: null },
        one_off_windows: [{ date: "2026-12-17", from: "17:00", to: "19:00" }],
        blocked_dates: ["2026-12-22"],
    },
    6: {
        weekly_windows: { mon: w("09:00", "15:00"), tue: null, wed: null, thu: null, fri: null, sat: w("09:00", "20:00"), sun: w("09:00", "20:00") },
        one_off_windows: [{ date: "2026-12-25", from: "10:00", to: "14:00" }],
        blocked_dates: ["2026-12-26"],
    },
};
