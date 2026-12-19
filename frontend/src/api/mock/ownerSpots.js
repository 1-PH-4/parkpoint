// The owner's own listings. status: "active", "paused" or "incomplete".
// The ids, names, prices and first photos are the same as in spots.js (ids 3 and 4), and the address is the exact one from
// exactLocations.js: the owner knows their own address, and `address` is shown only to the owner.
// Provisional field names (not agreed with the backend yet): spot_type, entry_method, max_vehicle_height_cm, capacity,
// entry_code, description. entry_code is the owner's own secret: it is shown only on owner screens, never to a customer.
export const mockOwnerSpots = [
    {
        id: 3,
        name: "Parkovisko na KVP",
        address: "Wuppertálska 8",
        district: "KVP",
        city: "Košice",
        price: 0.8,
        status: "active",
        spot_type: "outdoor",
        entry_method: "code",
        max_vehicle_height_cm: 210,
        capacity: 1,
        entry_code: "7316",
        description: "Vjazd cez zadnú bránu z Americkej ulice. Miesto číslo 12 je pri plote.",
        photos: ["/mock-images/spot-03.jpg", "/mock-images/spot-05.jpg", "/mock-images/spot-06.jpg"],
    },
    {
        id: 4,
        name: "Dvor na Juhu",
        address: "Hemerkova 3",
        district: "Juh",
        city: "Košice",
        price: 1.2,
        status: "active",
        spot_type: "outdoor",
        entry_method: "free",
        max_vehicle_height_cm: 195,
        capacity: 2,
        entry_code: "",
        description: "Vjazd z dvora, voľné miesto je vľavo pri garáži.",
        photos: ["/mock-images/spot-04.jpg"],
    },
];

// Development scenarios, same idea as mockOwnerMode and mockPaymentMode:
// mockOwnerSpotsMode: how the list of spots loads ("ready", "empty", "error").
// mockOwnerSaveMode: how every save of an owner edit ends ("success", "failed").
export const mockOwnerSpotsMode = "ready";
export const mockOwnerSaveMode = "success";
