import { MOCK_NOW } from "./mock/now";
import { mockBookings, mockBookingsMode } from "./mock/bookings";
import { mockExactLocations } from "./mock/exactLocations";
import { mockSpots } from "./mock/spots";
import { findNearestFreeDate } from "./availability";
import { FREE_CANCEL_MS } from "../lib/freeCancel";

// Plays the server for the Rezervácie tab. It joins the public spot data with the exact address and releases the entry code only when the
// rule allows it (design.md: 5 minutes before the start, or right after payment when it was paid late). Same rule as
// publicView in reservations.js. The frontend never decides this.
// shortcut: reads the mock list; becomes GET /api/reservations with the backend.
function publicView(item) {
    const spot = mockSpots.find((s) => s.id === item.spot_id);
    const minutesToStart = (Date.parse(item.starts_at) - Date.parse(MOCK_NOW)) / 60000;
    const exact = mockExactLocations[item.spot_id];
    // A spot without a code entry (free, barrier, ...) has nothing to release: entry_code stays null.
    const released = Boolean(exact.entry_code) && item.status === "upcoming" && (item.paid_late || minutesToStart <= 5);
    const { paid_late: _late, ...rest } = item;
    return { ...rest, spot_name: spot.name, district: spot.district, city: spot.city, photos: spot.photos, address: exact.address, position: exact.position, entry_code: released ? exact.entry_code : null };
}

// A working copy, so a cancellation lasts until the page is reloaded.
const items = structuredClone(mockBookings);

export async function getBookings(signal) {
    await Promise.resolve();
    signal.throwIfAborted();

    if (mockBookingsMode === "error") throw new Error("Mock bookings request failed");
    return mockBookingsMode === "empty" ? [] : items.map(publicView);
}

// Cancels an upcoming reservation. The server decides: free cancellation only until 60 minutes before the start.
// shortcut: mock only; becomes POST /api/reservations/{id}/cancel (404 -> "not_found", 409 -> "too_late").
// Throws an Error with `code`: "not_found" | "too_late".
export async function cancelBooking(id) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const item = items.find((b) => b.id === id);
    if (!item || item.status !== "upcoming") throw Object.assign(new Error("Reservation not found"), { code: "not_found" });
    if (Date.parse(MOCK_NOW) >= Date.parse(item.starts_at) - FREE_CANCEL_MS) throw Object.assign(new Error("Too late"), { code: "too_late" });
    item.status = "cancelled";
}

// Can the spot of a finished reservation be booked again? shortcut: the spot exists and has a free day; the real server knows.
export const canRebook = (spotId) => {
    const spot = mockSpots.find((s) => s.id === spotId);
    return Boolean(spot && findNearestFreeDate(spot, MOCK_NOW));
};
