import { mockSpotCalendar } from "./mock/spotCalendar";
import { formatTime, localDate } from "../lib/formatDate";
import { isAllDay } from "../lib/timeWindow";
import { MIN_DURATION, TIME_STEP, freeIntervals, mergeIntervals, nextStep, subtract } from "../lib/timeRules";

// The one place that decides what is free on a date: weekly window, one-off windows, blocks and reservations.
// shortcut: synchronous over the mock data; becomes an async endpoint with the backend, the callers keep the same shape.
// Times are minutes since 00:00 of the chosen date; an interval end above 1440 continues into the next day.
const DAY = 1440;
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

// The windows the owner offers on a date as [{from,to}]: the weekly one and the one-off ones. A date the owner blocked has none.
// Reservations are not subtracted (the spot detail shows what is offered, the booking screen what is still free).
export function getDayWindows(spot, date) {
    const calendar = mockSpotCalendar[spot.id];
    if (calendar?.blocks.some((item) => item.date === date)) return [];
    const own = weeklyWindow(spot, weekdayKey(date));
    const oneOff = (calendar?.one_off_windows ?? []).filter((item) => item.date === date);
    return [...(own ? [own] : []), ...oneOff.map(({ from, to }) => ({ from, to }))];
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

// The items of `date` and of its neighbour days, as minutes of `date`: a buffer or an overnight window can cross midnight.
const rangesAround = (items, date) =>
    [-1, 0, 1].flatMap((n) => {
        const day = shiftDate(date, n);
        return items.filter((item) => item.date === day).map(toInterval).map(([a, b]) => [a + n * DAY, b + n * DAY]);
    });

// The owner's windows that cover `date`, merged: [[start, end], ...]. Nothing is subtracted.
export function getWindowIntervals(spot, date) {
    const own = weeklyWindow(spot, weekdayKey(date));
    const before = weeklyWindow(spot, weekdayKey(shiftDate(date, -1)));
    const oneOff = (mockSpotCalendar[spot.id]?.one_off_windows ?? []).filter((item) => item.date === date);

    const windows = oneOff.map(toInterval);
    if (own) windows.push(toInterval(own));
    // The tail of yesterday's overnight window.
    if (before) {
        const [, end] = toInterval(before);
        if (end > DAY) windows.push([0, end - DAY]);
    }
    return mergeIntervals(windows);
}

// The windows as the booking timeline draws them: today without the times that have passed.
export function getAxisWindows(spot, date, nowIso) {
    const windows = getWindowIntervals(spot, date);
    return date === localDate(nowIso) ? subtract(windows, [0, nextStep(toMinutes(formatTime(nowIso)))]) : windows;
}

// Free intervals of `date`: [[start, end], ...] sorted, never in the past (today starts at the next 10 minutes).
export function getFreeIntervals(spot, date, nowIso) {
    const today = localDate(nowIso);
    if (date < today) return [];
    const calendar = mockSpotCalendar[spot.id];
    return freeIntervals(
        getWindowIntervals(spot, date),
        rangesAround(calendar?.reservations ?? [], date),
        rangesAround(calendar?.blocks ?? [], date),
        date === today ? nextStep(toMinutes(formatTime(nowIso))) : 0,
    );
}

// Start times (minutes) that leave room for the shortest booking inside one free interval, starting on this date.
export function bookableStarts(intervals) {
    const starts = [];
    for (const [a, b] of intervals) {
        for (let s = Math.ceil(a / TIME_STEP) * TIME_STEP; s + MIN_DURATION <= b && s < DAY; s += TIME_STEP) starts.push(s);
    }
    return starts;
}

// End times (minutes, may pass 1440) for a start: from the shortest booking to where the free interval stops.
export function bookableEnds(intervals, start) {
    const interval = intervals.find(([a, b]) => a <= start && start < b);
    if (!interval) return [];
    const ends = [];
    for (let e = start + MIN_DURATION; e <= interval[1]; e += TIME_STEP) ends.push(e);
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

// What a spot card says about now: {kind:"allDay"|"until"|"from"|"tomorrow"|"date", time, date}, or null within `days` days.
export function getNextFree(spot, nowIso, days = 60) {
    const today = localDate(nowIso);
    for (let i = 0; i < days; i++) {
        const date = shiftDate(today, i);
        const [first] = getFreeIntervals(spot, date, nowIso);
        if (!first) continue;
        const [start, end] = first;
        if (i > 1) return { kind: "date", time: toTime(start), date };
        if (i === 1) return { kind: "tomorrow", time: toTime(start), date };
        // Today starts at the next 10 minutes at the earliest, so an interval that starts there is free right now.
        if (start > nextStep(toMinutes(formatTime(nowIso)))) return { kind: "from", time: toTime(start), date };
        const window = weeklyWindow(spot, weekdayKey(date));
        if (window && isAllDay(window) && end === DAY) return { kind: "allDay", date };
        return { kind: "until", time: toTime(end), date };
    }
    return null;
}

export { WEEKDAYS };
