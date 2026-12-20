import { formatTime, localDate } from "../lib/formatDate";
import { toMinutes } from "./availability";
import { MOCK_NOW } from "./mock/now";
import { mockOwnerAvailability } from "./mock/ownerAvailability";
import { simulateSave } from "./ownerSave";
import { getConfirmedReservations } from "./ownerSpotReservations";

// The availability calendar of the owner's spots, one per spot: { weekly_windows, one_off_windows, blocked_dates }
// (the shape of GET /api/spots/{id}/availability, see mock/ownerAvailability.js).
// shortcut: in memory and mock only, lost on reload; each function below is one endpoint and becomes a fetch call with the backend.
// Like the endpoints, every change returns the whole calendar, and a refused change throws AvailabilityConflict (HTTP 409, or 422
// for a malformed window) with a short machine-readable `reason`. The rules are the ones of the backend services
// (availability_rules, weekly_schedule, one_off_windows, spot_availability); keep them in step with those.
// Confirmed reservations are only read, never written: no change of the calendar can alter a booking.
export const WEEK_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export class AvailabilityConflict extends Error {
    constructor(reason, status = 409) {
        super(reason);
        this.reason = reason;
        this.status = status;
    }
}
const conflict = (reason, status) => new AvailabilityConflict(reason, status);

let calendars = mockOwnerAvailability;
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());
// One shared object, so the snapshot stays the same between renders.
const emptyCalendar = { weekly_windows: Object.fromEntries(WEEK_KEYS.map((key) => [key, null])), one_off_windows: [], blocked_dates: [] };

export const getAvailability = (spotId) => calendars[spotId] ?? emptyCalendar;

export function subscribeAvailability(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

const save = (spotId, calendar) => {
    calendars = { ...calendars, [spotId]: calendar };
    emit();
    return calendar;
};

// Time as absolute minutes, so overnight windows and neighbouring days compare with plain numbers.
// shortcut: local time without daylight saving; the mock dates never cross a clock change.
const DAY = 1440;
const dayNumber = (date) => Date.parse(date + "T00:00:00Z") / 86400000;
const dateOf = (number) => new Date(number * 86400000).toISOString().slice(0, 10);
const weekdayKey = (date) => WEEK_KEYS[(new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7];

// [start, end] of a window that starts on `date`; an end not later than the start continues into the next day.
export function span(date, from, to) {
    const start = dayNumber(date) * DAY + toMinutes(from);
    let end = dayNumber(date) * DAY + toMinutes(to);
    if (end <= start) end += DAY;
    return [start, end];
}
export const overlaps = (a, b) => a[0] < b[1] && b[0] < a[1];

const today = () => localDate(MOCK_NOW);
const now = () => dayNumber(today()) * DAY + toMinutes(formatTime(MOCK_NOW));

// Confirmed reservations that have not ended yet, as spans (the backend ignores the ended ones too).
const reservationSpans = (spotId) =>
    getConfirmedReservations(spotId)
        .map((r) => span(localDate(r.starts_at), formatTime(r.starts_at), formatTime(r.ends_at)))
        .filter(([, end]) => end > now());

// The weekly windows that are not blocked and start the day before, on, or the day after `date` (the ones that can reach it).
function weeklySpansAround(calendar, date) {
    const spans = [];
    for (let n = dayNumber(date) - 1; n <= dayNumber(date) + 1; n++) {
        const day = dateOf(n);
        const window = calendar.weekly_windows[weekdayKey(day)];
        if (window && !calendar.blocked_dates.includes(day)) spans.push(span(day, window.from, window.to));
    }
    return spans;
}
const oneOffSpans = (calendar) => calendar.one_off_windows.map((w) => span(w.date, w.from, w.to));

const isScheduled = (calendar, minute) =>
    [...weeklySpansAround(calendar, dateOf(Math.floor(minute / DAY))), ...oneOffSpans(calendar)].some(([a, b]) => a <= minute && minute < b);

// Every half hour of the booking must be inside a window (the backend's booking_fits_schedule).
function bookingFits(calendar, [start, end]) {
    for (let t = start; t < end; t += 30) {
        if (!isScheduled(calendar, t) || !isScheduled(calendar, Math.min(t + 30, end) - 1)) return false;
    }
    return true;
}

// 30-minute steps, from and to differ (HTTP 422 in the backend).
function checkWindow({ from, to }) {
    const valid = (time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time ?? "") && toMinutes(time) % 30 === 0;
    if (!valid(from) || !valid(to) || from === to) throw conflict("invalid_window", 422);
}

// PUT /api/spots/{id}/availability/weekly — replace the weekly schedule with [{day,from,to}] (at most one window per day).
export async function replaceWeeklySchedule(spotId, windows) {
    await simulateSave();
    const days = windows.map((w) => w.day);
    if (new Set(days).size !== days.length || days.some((d) => !WEEK_KEYS.includes(d))) throw conflict("invalid_window", 422);
    windows.forEach(checkWindow);

    const old = getAvailability(spotId);
    const weekly = Object.fromEntries(WEEK_KEYS.map((key) => [key, null]));
    windows.forEach((w) => (weekly[w.day] = { from: w.from, to: w.to }));
    // A block of a weekday that no longer has a window is dropped.
    const updated = { ...old, weekly_windows: weekly, blocked_dates: old.blocked_dates.filter((d) => weekly[weekdayKey(d)]) };

    if (reservationSpans(spotId).some((booking) => !bookingFits(updated, booking))) throw conflict("schedule_affects_reservation");
    if (old.one_off_windows.some((w) => weekly[weekdayKey(w.date)])) throw conflict("schedule_one_off_weekday");
    const weeklyOnly = { ...updated, one_off_windows: [] };
    if (old.one_off_windows.some((w) => weeklySpansAround(weeklyOnly, w.date).some((s) => overlaps(s, span(w.date, w.from, w.to))))) {
        throw conflict("schedule_overlaps_one_off");
    }
    return save(spotId, updated);
}

// POST /api/spots/{id}/availability/one-off-windows — add {date,from,to}.
export async function addOneOffWindow(spotId, window) {
    checkWindow(window);
    const calendar = getAvailability(spotId);
    if (window.date < today()) throw conflict("past_date");
    if (calendar.blocked_dates.includes(window.date)) throw conflict("one_off_on_blocked_date");
    if (calendar.one_off_windows.some((w) => w.date === window.date)) throw conflict("one_off_exists");
    if (calendar.weekly_windows[weekdayKey(window.date)]) throw conflict("one_off_on_weekly_day");

    const wanted = span(window.date, window.from, window.to);
    if (weeklySpansAround(calendar, window.date).some((s) => overlaps(s, wanted))) throw conflict("one_off_overlaps_weekly");
    if (reservationSpans(spotId).some((s) => overlaps(s, wanted))) throw conflict("one_off_overlaps_reservation");
    if (oneOffSpans(calendar).some((s) => overlaps(s, wanted))) throw conflict("one_off_overlaps_one_off");

    const added = [...calendar.one_off_windows, { date: window.date, from: window.from, to: window.to }];
    return save(spotId, { ...calendar, one_off_windows: added.sort((a, b) => a.date.localeCompare(b.date) || a.from.localeCompare(b.from)) });
}

// DELETE /api/spots/{id}/availability/one-off-windows/{date} (the backend answers 204 with no body; the whole calendar is returned here).
export async function removeOneOffWindow(spotId, date) {
    const calendar = getAvailability(spotId);
    const window = calendar.one_off_windows.find((w) => w.date === date);
    if (!window) throw conflict("no_one_off");
    const wanted = span(window.date, window.from, window.to);
    if (reservationSpans(spotId).some((s) => overlaps(s, wanted))) throw conflict("one_off_reserved");
    return save(spotId, { ...calendar, one_off_windows: calendar.one_off_windows.filter((w) => w.date !== date) });
}

// PUT /api/spots/{id}/availability/blocks/{date} — block the weekly window of one date.
export async function blockWindow(spotId, date) {
    const calendar = getAvailability(spotId);
    if (date < today()) throw conflict("past_date");
    if (calendar.blocked_dates.includes(date)) throw conflict("already_blocked");
    const window = calendar.weekly_windows[weekdayKey(date)];
    if (!window) throw conflict("no_weekly_window");
    const wanted = span(date, window.from, window.to);
    if (reservationSpans(spotId).some((s) => overlaps(s, wanted))) throw conflict("window_reserved");
    return save(spotId, { ...calendar, blocked_dates: [...calendar.blocked_dates, date].sort() });
}

// DELETE /api/spots/{id}/availability/blocks/{date} — "Aktivovať".
export async function unblockWindow(spotId, date) {
    const calendar = getAvailability(spotId);
    if (!calendar.blocked_dates.includes(date)) throw conflict("not_blocked");
    return save(spotId, { ...calendar, blocked_dates: calendar.blocked_dates.filter((d) => d !== date) });
}
