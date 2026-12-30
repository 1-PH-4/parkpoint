// The math of the owner's day timeline (Prehľad -> a spot). Pure functions; times are minutes from 00:00 of the shown day,
// so a value below 0 is yesterday and one above 1440 is tomorrow. Intervals are [start, end].
import { localDate, minutesOfDay } from "./formatDate.js";
import { BUFFER, mergeIntervals } from "./timeRules.js";

const DAY = 1440;
const GAP_PX = 50; // between two open windows of one day ("Nedostupné")

const dayNumber = (date) => Date.parse(date + "T00:00:00Z") / 86400000;

export const minutesFrom = (date, iso) => (dayNumber(localDate(iso)) - dayNumber(date)) * DAY + minutesOfDay(iso);

export const touchesDay = ([a, b]) => b > 0 && a < DAY;

// The parts of the axis: the day's windows, what is left of yesterday's window after midnight, and the reservations of the day
// (a reservation stays visible even if the owner has changed the window since). Nothing before 00:00.
export function daySegments(windows, previousWindows, ranges) {
    const tail = previousWindows.map(([a, b]) => [a - DAY, b - DAY]);
    const all = [...windows, ...tail, ...ranges.filter(touchesDay)].map(([a, b]) => [Math.max(a, 0), b]);
    return mergeIntervals(all.filter(([a, b]) => b > a));
}

// An hour is 64px, or 96px when the day has 4 hours or less, so a short window does not look lost.
// y(minute) is the pixel position; it is only meaningful for minutes inside a segment.
export function axisLayout(segments) {
    const hourPx = segments.reduce((sum, [a, b]) => sum + b - a, 0) <= 240 ? 96 : 64;
    const px = (minutes) => (minutes * hourPx) / 60;
    let next = 0;
    const parts = segments.map(([a, b]) => {
        const part = { a, b, top: next };
        next += px(b - a) + GAP_PX;
        return part;
    });
    const y = (minute) => {
        const part = parts.find((p) => minute <= p.b) ?? parts.at(-1);
        return part.top + px(minute - part.a);
    };
    return { hourPx, px, y, parts, gap: GAP_PX, height: Math.max(0, next - GAP_PX) };
}

// The free minutes kept before and after each reservation, only where they fit inside a segment. Shared ones appear once.
export function bufferStrips(ranges, segments) {
    const strips = ranges
        .flatMap(([a, b]) => [[a - BUFFER, a], [b, b + BUFFER]])
        .filter(([x, z]) => segments.some(([a, b]) => x >= a && z <= b));
    return [...new Map(strips.map((strip) => [strip[0], strip])).values()];
}

// "done" | "live" | "next"
export function reservationState({ starts_at, ends_at }, nowIso) {
    const now = Date.parse(nowIso);
    if (Date.parse(ends_at) <= now) return "done";
    return Date.parse(starts_at) > now ? "next" : "live";
}
