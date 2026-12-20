import { mockOwnerIncome } from "./mock/ownerIncome";
import { mockOwnerMode, mockOwnerReservations } from "./mock/ownerReservations";
import { mockOwnerSpots } from "./mock/ownerSpots";

// Plays the server for the owner's Prehľad and the reservation detail: the income and the reservations of the owner's
// spots, each joined with the public data of its spot (name, district, photos).
// shortcut: one call for both screens, reads the mock; becomes GET /api/owner/overview (or two endpoints) with the backend.
export async function getOwnerOverview(signal) {
    await Promise.resolve();
    signal.throwIfAborted();

    if (mockOwnerMode === "error") throw new Error("Mock owner overview request failed");
    const reservations = mockOwnerMode === "empty" ? [] : mockOwnerReservations.map((r) => {
        const spot = mockOwnerSpots.find((s) => s.id === r.spot_id);
        // The owner knows the spot's street address, so the owner screens show "street, city" (not the district).
        return { ...r, spot_name: spot.name, address: spot.address, district: spot.district, city: spot.city, photos: spot.photos };
    });
    return { income: mockOwnerIncome, reservations };
}
