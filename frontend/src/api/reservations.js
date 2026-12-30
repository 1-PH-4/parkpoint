import { MOCK_NOW } from "./mock/now";
import { mockExactLocations } from "./mock/exactLocations";
import { mockPaymentMode } from "./mock/payment";
import { bookableEnds, bookableStarts, getFreeIntervals } from "./availability";
import { calcPrice } from "../lib/bookingPrice";
import { localDate, localIso } from "../lib/formatDate";
import { FREE_CANCEL_MS } from "../lib/freeCancel";

// Plays the server for the booking: it re-checks the term, takes the payment and releases the exact address and entry code.
// The exact position is public on the spot listing; the address and code remain private until their release times.
// shortcut: in-memory and mock only; becomes POST /api/reservations and GET /api/reservations/:id with the backend.
// Kept in sessionStorage so a reload (for example coming back from Google Maps) does not lose the booking; the real server will.
const KEY = "pp-mock-reservations";
const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "{\"items\":[],\"attempts\":[]}");
const reservations = new Map(saved.items.map((item) => [item.id, item]));
const attempts = new Map(saved.attempts); // attemptId -> reservation id: paying again with the same attempt never creates a second reservation
let nextId = Math.max(0, ...reservations.keys()) + 1;
const persist = () => sessionStorage.setItem(KEY, JSON.stringify({ items: [...reservations.values()], attempts: [...attempts] }));

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const addDay = (date) => new Date(Date.parse(date + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);

// Same shape the screens show; the code is released 5 minutes before the start, or at payment when that is already inside
// the 60 minutes of the free cancellation (design.md, Open question 14).
function publicView(item) {
    const minutesToStart = (Date.parse(item.starts_at) - Date.parse(MOCK_NOW)) / 60000;
    const released = item.paid_late || minutesToStart <= 5;
    const { secret_code, paid_late: _late, ...rest } = item;
    return { ...rest, entry_code: released ? secret_code : null };
}

// term: {date: "2026-12-14", from: minutes, to: minutes (may pass 1440)}. Throws an Error with `code`: "taken" | "card_declined" | "location_unavailable".
export async function payReservation({ spot, term, vehicle, attemptId }) {
    await wait(mockPaymentMode === "slow" ? 2500 : 700);

    const known = attempts.get(attemptId);
    if (known) return publicView(reservations.get(known));

    if (mockPaymentMode === "failed") throw Object.assign(new Error("Card declined"), { code: "card_declined" });

    const intervals = getFreeIntervals(spot, term.date, MOCK_NOW);
    const stillFree = bookableStarts(intervals).includes(term.from) && bookableEnds(intervals, term.from).includes(term.to);
    if (!stillFree) throw Object.assign(new Error("Term taken"), { code: "taken" });

    const secret = mockExactLocations[spot.id];
    if (!secret) throw Object.assign(new Error("Private reservation details are unavailable"), { code: "location_unavailable" });
    // The offset of Europe/Bratislava on that day (+01:00 in winter, +02:00 in summer), never a fixed one.
    const startsAt = localIso(term.date, term.from);
    const endDate = term.to >= 1440 ? addDay(term.date) : term.date; // 24:00 is 00:00 of the next day
    const endsAt = localIso(endDate, term.to % 1440);
    const msToStart = Date.parse(startsAt) - Date.parse(MOCK_NOW);

    const item = {
        id: nextId++,
        spot_id: spot.id,
        spot_name: spot.name,
        address: secret.address,
        position: secret.position,
        starts_at: startsAt,
        ends_at: endsAt,
        amount: calcPrice(spot.price, (Date.parse(endsAt) - Date.parse(startsAt)) / 60000).total,
        vehicle_plate: vehicle.plate,
        secret_code: secret.entry_code,
        paid_late: msToStart <= FREE_CANCEL_MS,
    };
    reservations.set(item.id, item);
    attempts.set(attemptId, item.id);
    persist();
    return publicView(item);
}

export async function getReservation(id, signal) {
    await Promise.resolve();
    signal.throwIfAborted();

    const item = reservations.get(Number(id));
    if (!item) throw Object.assign(new Error("Reservation not found"), { code: "not_found" });
    return publicView(item);
}

// For the screens: the calendar day of a reservation start ("2026-12-14").
export const reservationDate = (item) => localDate(item.starts_at);
