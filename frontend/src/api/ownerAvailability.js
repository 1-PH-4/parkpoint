import { formatTime, localDate } from "../lib/formatDate";
import { toMinutes } from "./availability";
import { isLongEnough } from "../lib/timeWindow";
import { TIME_STEP } from "../lib/timeRules";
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
// Confirmed reservations are only read, never written: no change of the calendar can alter a booking. So a change of the weekly
// schedule is never refused over a reservation, and it overwrites the one-off windows it collides with (the screen asks first).
// provisional: the backend still refuses such a schedule change (409); it has to be changed to match (see the backend task).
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

// The calendar of a spot that was just published: the weekly windows of the wizard draft, nothing else (a new spot has no
// one-off windows or blocks). No windows at all gives the empty calendar, so 5c, 5d and 5e work for the new spot at once.
export function setSpotAvailability(spotId, weekly) {
    const weeklyWindows = Object.fromEntries(WEEK_KEYS.map((key) => [key, weekly?.[key] ?? null]));
    save(spotId, { weekly_windows: weeklyWindows, one_off_windows: [], blocked_dates: [] });
}

// The weekly schedule the owner is editing in Dostupnosť but has not saved yet: { mon..sun: {from,to} or null } per spot.
// While it exists, the owner calendar (5e) shows and checks against the calendar as it will be after the save (the weekly
// windows of the draft, and without the blocks and one-off windows that save would drop). The saved calendar is never changed by it.
// shortcut: in memory, set when the owner opens the calendar from the schedule, cleared when the schedule screen opens or saves.
let drafts = {};
const effective = {};
export const getWeeklyDraft = (spotId) => drafts[spotId] ?? null;
export function setWeeklyDraft(spotId, weekly) {
    drafts = { ...drafts, [spotId]: weekly };
    emit();
}
export function clearWeeklyDraft(spotId) {
    if (!drafts[spotId]) return;
    drafts = Object.fromEntries(Object.entries(drafts).filter(([key]) => key !== String(spotId)));
    emit();
}
const weekToWindows = (week) => WEEK_KEYS.filter((key) => week[key]).map((key) => ({ day: key, ...week[key] }));
// The saved calendar, or the calendar after the draft is saved. The same object until saved or draft changes (a stable snapshot).
export function getEffectiveAvailability(spotId) {
    const saved = getAvailability(spotId);
    const draft = drafts[spotId];
    if (!draft) return saved;
    const hit = effective[spotId];
    if (hit && hit.saved === saved && hit.draft === draft) return hit.result;
    const result = applyWeekly(saved, weekToWindows(draft)).calendar;
    effective[spotId] = { saved, draft, result };
    return result;
}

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

// The windows that start on `date` as [start, end] minutes of that day (an end above 1440 runs past midnight).
export function windowsOn(calendar, date) {
    const weekly = calendar.blocked_dates.includes(date) ? null : calendar.weekly_windows[weekdayKey(date)];
    const windows = [...(weekly ? [weekly] : []), ...calendar.one_off_windows.filter((w) => w.date === date)];
    return windows.map((w) => span(date, w.from, w.to).map((minute) => minute - dayNumber(date) * DAY));
}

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

// Does a confirmed reservation start on this weekday ("mon".."sun")? For the note when the owner removes that weekday's window.
export const hasReservationOnWeekday = (spotId, key) =>
    reservationSpans(spotId).some(([start]) => weekdayKey(dateOf(Math.floor(start / DAY))) === key);

// 10-minute steps, at least 30 minutes; 00:00 to 00:00 = the whole day. The backend still wants 30-minute steps.
function checkWindow({ from, to }) {
    const valid = (time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time ?? "") && toMinutes(time) % TIME_STEP === 0;
    if (!valid(from) || !valid(to) || !isLongEnough({ from, to })) throw conflict("invalid_window", 422);
}

// PUT /api/spots/{id}/availability/weekly — replace the weekly schedule with [{day,from,to}] (at most one window per day).
export async function replaceWeeklySchedule(spotId, windows) {
    await simulateSave();
    const days = windows.map((w) => w.day);
    if (new Set(days).size !== days.length || days.some((d) => !WEEK_KEYS.includes(d))) throw conflict("invalid_window", 422);
    windows.forEach(checkWindow);

    const calendar = save(spotId, applyWeekly(getAvailability(spotId), windows).calendar);
    clearWeeklyDraft(spotId);
    return calendar;
}

// What PUT .../availability/weekly would overwrite, without saving: { overwritten: [one-off windows that would be dropped] }.
// The screen asks the owner before it saves, so the owner knows what is going to happen.
export function previewWeeklySchedule(spotId, windows) {
    return { overwritten: applyWeekly(getAvailability(spotId), windows).overwritten };
}

// The calendar after a weekly schedule, and the one-off windows it overwrites. Never refused over a reservation.
function applyWeekly(old, windows) {
    const weekly = Object.fromEntries(WEEK_KEYS.map((key) => [key, null]));
    windows.forEach((w) => (weekly[w.day] = { from: w.from, to: w.to }));
    // A block of a weekday that no longer has a window is dropped.
    const updated = { ...old, weekly_windows: weekly, blocked_dates: old.blocked_dates.filter((d) => weekly[weekdayKey(d)]) };
    // A one-off window that sits on a weekday with a recurring window now, or overlaps one, is overwritten (dropped).
    const collides = (w) => weekly[weekdayKey(w.date)] || weeklySpansAround(updated, w.date).some((s) => overlaps(s, span(w.date, w.from, w.to)));
    return {
        calendar: { ...updated, one_off_windows: old.one_off_windows.filter((w) => !collides(w)) },
        overwritten: old.one_off_windows.filter(collides),
    };
}

// POST /api/spots/{id}/availability/one-off-windows — add {date,from,to}.
export async function addOneOffWindow(spotId, window) {
    checkWindow(window);
    const calendar = getEffectiveAvailability(spotId);
    if (window.date < today()) throw conflict("past_date");
    if (calendar.blocked_dates.includes(window.date)) throw conflict("one_off_on_blocked_date");
    if (calendar.one_off_windows.some((w) => w.date === window.date)) throw conflict("one_off_exists");
    if (calendar.weekly_windows[weekdayKey(window.date)]) throw conflict("one_off_on_weekly_day");

    const wanted = span(window.date, window.from, window.to);
    if (weeklySpansAround(calendar, window.date).some((s) => overlaps(s, wanted))) throw conflict("one_off_overlaps_weekly");
    if (reservationSpans(spotId).some((s) => overlaps(s, wanted))) throw conflict("one_off_overlaps_reservation");
    if (oneOffSpans(calendar).some((s) => overlaps(s, wanted))) throw conflict("one_off_overlaps_one_off");

    const base = getAvailability(spotId);
    const added = [...base.one_off_windows, { date: window.date, from: window.from, to: window.to }];
    save(spotId, { ...base, one_off_windows: added.sort((a, b) => a.date.localeCompare(b.date) || a.from.localeCompare(b.from)) });
    return getEffectiveAvailability(spotId);
}

// DELETE /api/spots/{id}/availability/one-off-windows/{date} (the backend answers 204 with no body; the whole calendar is returned here).
export async function removeOneOffWindow(spotId, date) {
    const calendar = getEffectiveAvailability(spotId);
    const window = calendar.one_off_windows.find((w) => w.date === date);
    if (!window) throw conflict("no_one_off");
    const wanted = span(window.date, window.from, window.to);
    if (reservationSpans(spotId).some((s) => overlaps(s, wanted))) throw conflict("one_off_reserved");
    const base = getAvailability(spotId);
    save(spotId, { ...base, one_off_windows: base.one_off_windows.filter((w) => w.date !== date) });
    return getEffectiveAvailability(spotId);
}

// PUT /api/spots/{id}/availability/blocks/{date} — block the weekly window of one date.
export async function blockWindow(spotId, date) {
    const calendar = getEffectiveAvailability(spotId);
    if (date < today()) throw conflict("past_date");
    if (calendar.blocked_dates.includes(date)) throw conflict("already_blocked");
    const window = calendar.weekly_windows[weekdayKey(date)];
    if (!window) throw conflict("no_weekly_window");
    const wanted = span(date, window.from, window.to);
    if (reservationSpans(spotId).some((s) => overlaps(s, wanted))) throw conflict("window_reserved");
    const base = getAvailability(spotId);
    save(spotId, { ...base, blocked_dates: [...base.blocked_dates, date].sort() });
    return getEffectiveAvailability(spotId);
}

// DELETE /api/spots/{id}/availability/blocks/{date} — "Aktivovať".
export async function unblockWindow(spotId, date) {
    const calendar = getEffectiveAvailability(spotId);
    if (!calendar.blocked_dates.includes(date)) throw conflict("not_blocked");
    const base = getAvailability(spotId);
    save(spotId, { ...base, blocked_dates: base.blocked_dates.filter((d) => d !== date) });
    return getEffectiveAvailability(spotId);
}
