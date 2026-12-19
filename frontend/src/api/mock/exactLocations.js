// Mock of what only the server knows: the exact address, position and entry code of a spot.
// Only api/reservations.js may import this file (it plays the server and releases these after payment).
// Spot objects and spot screens never carry these fields. Positions are [longitude, latitude].
export const mockExactLocations = {
    1: { address: "Hlavná 41, Košice", position: [21.2514, 48.7189], entry_code: "4821" },
    2: { address: "Moyzesova 12, Košice", position: [21.2402, 48.7124], entry_code: "7340" },
    3: { address: "Wuppertálska 8, Košice", position: [21.2266, 48.7058], entry_code: "1593" },
    4: { address: "Hemerkova 3, Košice", position: [21.2633, 48.6984], entry_code: "2086" },
    5: { address: "Jahodná 5, Košice", position: [21.2816, 48.7075], entry_code: "6612" },
};
// Spots without an entry here use their own listed position (see api/reservations.js), so every mock spot can be booked.
