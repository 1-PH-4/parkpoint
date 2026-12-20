// The owner's own listings. status: "active", "paused" or "incomplete".
// They are two spots of spots.js (ids 1 and 6) with everything copied from there: id, name, district, price, type, entry,
// height, capacity and photos; the address is the exact one from exactLocations.js (the owner knows their own address, and
// `address` is shown only to the owner). The owner calendar (ownerAvailability.js), the owner reservations and the customer
// calendar (spotCalendar.js) use the same ids.
// Provisional field names (not agreed with the backend yet): city, spot_type, entry_method, max_vehicle_height_cm, capacity,
// entry_code, description. entry_code is the owner's own secret: shown only on owner screens, never to a customer; both spots
// have none, because neither is entered with a code.
export const mockOwnerSpots = [
    {
        id: 1,
        name: "Parkovanie pri Hlavnej",
        address: "Hlavná 41",
        district: "Staré Mesto",
        city: "Košice",
        price: 2.5,
        status: "active",
        spot_type: "outdoor",
        entry_method: "free",
        max_vehicle_height_cm: 200,
        capacity: 2,
        entry_code: "",
        description: "Miesto je hneď pri hlavnej ulici, vjazd je voľný a značené miesta sú vpravo.",
        photos: ["/mock-images/kosice-1.jpeg", "/mock-images/kosice-2.jpeg", "/mock-images/kosice-3.jpeg"],
    },
    {
        id: 6,
        name: "Miesto v Ťahanovciach",
        address: "Ťahanovské riadky 14",
        district: "Ťahanovce",
        city: "Košice",
        price: 0.6,
        status: "active",
        spot_type: "outdoor",
        entry_method: "barrier",
        max_vehicle_height_cm: null,
        capacity: 1,
        entry_code: "",
        description: "Vjazd je cez závoru, miesto je prvé vľavo za vjazdom.",
        photos: ["/mock-images/spot-06.jpg", "/mock-images/spot-06-2.jpg"],
    },
];

// Development scenarios, same idea as mockOwnerMode and mockPaymentMode:
// mockOwnerSpotsMode: how the list of spots loads ("ready", "empty", "error").
// mockOwnerSaveMode: how every save of an owner edit ends ("success", "failed").
export const mockOwnerSpotsMode = "ready";
export const mockOwnerSaveMode = "success";
