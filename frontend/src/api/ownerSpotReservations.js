import { mockOwnerReservations } from "./mock/ownerReservations";

// Confirmed reservations of one owner spot: [{ starts_at, ends_at, plate }] with ISO dates.
// provisional: the backend does not send this yet. Its availability endpoint returns no reservations, but the owner calendar (5e)
// lists them under the window of a day, and the availability rules need them. The shape and the endpoint have to be agreed.
// shortcut: reads the same mock as Prehľad (section 4), so the two screens agree; becomes a request with the backend.
export function getConfirmedReservations(spotId) {
    return mockOwnerReservations
        .filter((r) => r.spot_id === Number(spotId))
        .map((r) => ({ starts_at: r.starts_at, ends_at: r.ends_at, plate: r.vehicle.plate }));
}
