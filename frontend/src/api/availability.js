import { mockSpotCalendar } from "./mock/spotCalendar";
import { formatTime, localDate } from "../lib/formatDate";

// The one place that decides what is free on a date: weekly window, one-off windows, blocks and reservations.
// shortcut: synchronous over the mock data; becomes an async endpoint with the backend, the callers keep the same shape.
// Times are minutes since 00:00 of the chosen date; an interval end above 1440 continues into the next day.
const DAY = 1440;
const STEP = 30;
const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export const toMinutes = (time) => +time.slice(0, 2) * 60 + +time.slice(3, 5);
export const toTime = (minutes) => {
    const m = ((minutes % DAY) + DAY) % DAY;
    return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
};

const weekdayKey = (date) => WEEKDAYS[new Date(date + "T00:00:00Z").getUTCDay()];
const shiftDate = (date, days) => new Date(Date.parse(date + "T00:00:00Z") + days * DAY * 60000).toISOString().slice(0, 10);

// The window of a weekday ("mon".."sun") as {from,to}, or null when the spot is closed that day.
export function weeklyWindow(spot, key) {
    if (spot.weekly_windows) return spot.weekly_windows[key] ?? null;
    const { days, from, to } = spot.availability;
    return days.includes(key) ? { from, to } : null;
}

const toInterval = ({ from, to }) => {
    const start = toMinutes(from);
    const end = toMinutes(to);
    return [start, end <= start ? end + DAY : end];
};

function subtract(intervals, [from, to]) {
    return intervals.flatMap(([a, b]) => {
        if (to <= a || from >= b) return [[a, b]];
        return [[a, Math.max(a, from)], [Math.min(b, to), b]].filter(([x, y]) => y > x);
    });
}

// Busy ranges of one date (blocks and other customers' reservations), for the line "Od 11:00 do 13:00 je miesto obsadené."
export function getBusyRanges(spot, date) {
    const calendar = mockSpotCalendar[spot.id];
    if (!calendar) return [];
    return [...calendar.blocks, ...calendar.reservations]
        .filter((item) => item.date === date)
        .map(toInterval)
        .sort((x, y) => x[0] - y[0]);
}

// Free intervals of `date`: [[start, end], ...] sorted, never in the past (today starts at the next half hour).
export function getFreeIntervals(spot, date, nowIso) {
    const today = localDate(nowIso);
    if (date < today) return [];

    const own = weeklyWindow(spot, weekdayKey(date));
    const before = weeklyWindow(spot, weekdayKey(shiftDate(date, -1)));
    const oneOff = (mockSpotCalendar[spot.id]?.one_off_windows ?? []).filter((item) => item.date === date);

    let free = [];
    if (own) free.push(toInterval(own));
    // The tail of yesterday's overnight window.
    if (before) {
        const [, end] = toInterval(before);
        if (end > DAY) free.push([0, end - DAY]);
    }
    free.push(...oneOff.map(toInterval));
    free = free.sort((x, y) => x[0] - y[0]).reduce((merged, [a, b]) => {
        const last = merged.at(-1);
        if (last && a <= last[1]) last[1] = Math.max(last[1], b);
        else merged.push([a, b]);
        return merged;
    }, []);

    for (const busy of getBusyRanges(spot, date)) free = subtract(free, busy);

    if (date === today) {
        const now = toMinutes(formatTime(nowIso));
        free = subtract(free, [0, Math.floor(now / STEP) * STEP + STEP]);
    }
    return free.filter(([a, b]) => b - a >= STEP);
}

// Start times (minutes) that leave at least 30 minutes inside one free interval, starting on this date.
export function bookableStarts(intervals) {
    const starts = [];
    for (const [a, b] of intervals) {
        for (let s = Math.ceil(a / STEP) * STEP; s + STEP <= b && s < DAY; s += STEP) starts.push(s);
    }
    return starts;
}

// End times (minutes, may pass 1440) for a start: from start + 30 minutes to where the free interval stops (the next booking).
export function bookableEnds(intervals, start) {
    const interval = intervals.find(([a, b]) => a <= start && start < b);
    if (!interval) return [];
    const ends = [];
    for (let e = start + STEP; e <= interval[1]; e += STEP) ends.push(e);
    return ends;
}

// "past" | "free" | "busy": what the date picker needs for one day.
export function getDayState(spot, date, nowIso) {
    if (date < localDate(nowIso)) return "past";
    return bookableStarts(getFreeIntervals(spot, date, nowIso)).length ? "free" : "busy";
}

// The nearest date (from today) with a bookable start, or null within `days` days.
export function findNearestFreeDate(spot, nowIso, days = 60) {
    const today = localDate(nowIso);
    for (let i = 0; i < days; i++) {
        const date = shiftDate(today, i);
        if (getDayState(spot, date, nowIso) === "free") return date;
    }
    return null;
}

export { WEEKDAYS };
