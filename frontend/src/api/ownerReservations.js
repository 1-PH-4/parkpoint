import { getNow } from "./clock";
import { mockOwnerIncome } from "./mock/ownerIncome";
import { mockOwnerMode, mockOwnerReservations } from "./mock/ownerReservations";
import { getOwnerSpots } from "./ownerSpots";

// Fixed 30 days, not a calendar month, the same as PHONE_VISIBLE_AFTER_END in the backend.
const PHONE_VISIBLE_AFTER_END_MS = 30 * 24 * 3600000;

// What the server tells an owner about a customer: never the whole surname, and no phone 30 days after the end.
export function ownerCustomer({ first_name, last_name, phone, avatar_color }, endsAt, nowIso) {
    const expired = Date.parse(nowIso) >= Date.parse(endsAt) + PHONE_VISIBLE_AFTER_END_MS;
    return { first_name, last_initial: Array.from(last_name)[0] ?? "", avatar_color, phone: expired ? null : phone };
}

// Plays the server for the owner's Prehľad and the timeline of a spot: the income, the owner's spots and their reservations.
// shortcut: one call for both screens, all reservations at once; with the backend it becomes GET /api/owner/overview and
// a per-spot request for a range of days.
export async function getOwnerOverview(signal) {
    await Promise.resolve();
    signal.throwIfAborted();

    if (mockOwnerMode === "error") throw new Error("Mock owner overview request failed");
    const now = getNow();
    const reservations = mockOwnerMode === "empty" ? [] : mockOwnerReservations.map((r) => ({ ...r, customer: ownerCustomer(r.customer, r.ends_at, now) }));
    return { income: mockOwnerIncome, spots: getOwnerSpots(), reservations };
}
