// The math of the booking timeline (screen "Výber času"). Pure functions; minutes, intervals are [start, end].
// `free` are the bookable intervals of the day, `term` is {from, to}.
import { MIN_DURATION, TIME_STEP, subtract } from "./timeRules.js";

export const PX_PER_MINUTE = 96 / 60; // one hour is 96px, 10 minutes are 16px
const LAST_START = 1440 - TIME_STEP; // a booking starts on the chosen date; only its end may pass midnight

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const gapAround = (free, from, to) => free.find(([a, b]) => a <= from && to <= b);

// The parts of the owner's windows that cannot be booked (other bookings with their buffer, blocks, too short gaps). A free
// interval that begins after the last start of the day is one of them: nothing on this date can reach it.
export const occupiedRanges = (windows, free) => free.filter(([a]) => a <= LAST_START).reduce(subtract, windows);

// The term after dragging by `delta` minutes. kind: "start" and "end" resize it, "move" shifts it.
// It stays inside the free interval it is in, so it never crosses an occupied time.
export function changeTerm(free, term, kind, delta) {
    const gap = gapAround(free, term.from, term.to);
    if (!gap) return term;
    const [lo, hi] = gap;
    const { from, to } = term;
    if (kind === "start") return { ...term, from: clamp(from + delta, lo, Math.min(to - MIN_DURATION, LAST_START)) };
    if (kind === "end") return { ...term, to: clamp(to + delta, from + MIN_DURATION, hi) };
    const length = to - from;
    const next = clamp(from + delta, lo, Math.min(hi - length, LAST_START));
    return { ...term, from: next, to: next + length };
}

// A tap on a free time moves the term there (shorter if the free interval is shorter). null when nothing can start there.
export function moveTo(free, term, minute) {
    const gap = free.find(([a, b]) => minute >= a && minute < b);
    if (!gap) return null;
    const length = Math.min(term.to - term.from, gap[1] - gap[0]);
    const from = clamp(Math.floor(minute / TIME_STEP) * TIME_STEP, gap[0], Math.min(gap[1] - length, LAST_START));
    return from < gap[0] ? null : { ...term, from, to: from + length };
}

// One arrow key press: like changeTerm, but at the edge of a free interval it jumps to the previous or next free
// interval, so the keyboard reaches every time a tap reaches.
export function stepTerm(free, term, kind, delta) {
    const next = changeTerm(free, term, kind, delta);
    if (next.from !== term.from || next.to !== term.to) return next;
    // Jump only from the edge of the free interval, not when the 30 minute minimum is what stops the arrow.
    const atEdge = delta < 0
        ? kind !== "end" && free.some(([a]) => a === term.from)
        : kind !== "start" && free.some(([, b]) => b === term.to);
    if (!atEdge) return term;
    const length = term.to - term.from;
    const others = delta < 0
        ? free.filter(([, b]) => b <= term.from).reverse().map(([a, b]) => Math.max(a, b - length))
        : free.filter(([a]) => a >= term.to).map(([a]) => a);
    for (const minute of others) {
        const moved = moveTo(free, term, minute);
        if (moved) return moved;
    }
    return term;
}

// The term itself while it is still bookable. Once its start has passed, the next place where the same length fits.
export function fitTerm(free, term) {
    const length = term.to - term.from;
    for (const [a, b] of free) {
        const from = Math.max(a, term.from);
        if (from + length <= b && from <= LAST_START) return { ...term, from, to: from + length };
    }
    return null;
}
