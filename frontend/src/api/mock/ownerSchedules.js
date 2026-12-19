// Weekly schedule of the owner's spots, keyed by spot id (3 and 4 are the same ids as in ownerSpots.js).
// One window per weekday: enabled, from, to ("HH:MM"). A `to` earlier than `from` continues into the next day (17:00 to 02:00).
// A day that is switched off keeps its times, so switching it on again brings them back.
// The weekday windows match mock/spots.js, and the Monday ones cover the reservations in mockOwnerReservations.js.
const day = (enabled, from, to) => ({ enabled, from, to });

export const mockOwnerSchedules = {
    3: {
        mon: day(true, "07:00", "16:00"),
        tue: day(true, "07:00", "16:00"),
        wed: day(true, "07:00", "16:00"),
        thu: day(true, "07:00", "16:00"),
        fri: day(true, "07:00", "14:00"),
        sat: day(true, "09:00", "13:00"),
        sun: day(false, "09:00", "13:00"),
    },
    4: {
        mon: day(true, "08:00", "15:30"),
        tue: day(true, "08:00", "15:30"),
        wed: day(true, "08:00", "12:00"),
        thu: day(true, "08:00", "15:30"),
        fri: day(true, "08:00", "15:30"),
        sat: day(true, "17:00", "02:00"),
        sun: day(false, "09:00", "13:00"),
    },
};
