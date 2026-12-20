// Mock of private reservation details. Exact positions are also public in the spot listing; addresses and entry codes stay
// private until payment and code-release time. Only api/reservations.js and api/bookings.js may import this file.
// Positions are [longitude, latitude] and match the public positions in spots.js.
// entry_code is a string where the spot's entry_method is "code" and an explicit null for every other way in (free, barrier, key or chip, doorman, visitor registration): such a spot has no code to release.
export const mockExactLocations = {
    1: { address: "Hlavná 41, Košice", position: [21.2514, 48.7189], entry_code: null }, // free
    2: { address: "Moyzesova 12, Košice", position: [21.2402, 48.7124], entry_code: null }, // barrier
    3: { address: "Wuppertálska 8, Košice", position: [21.2266, 48.7058], entry_code: "4829" }, // code
    4: { address: "Hemerkova 3, Košice", position: [21.2633, 48.6984], entry_code: null }, // free
    5: { address: "Jahodná 5, Košice", position: [21.2816, 48.7075], entry_code: "6612" }, // code
    6: { address: "Ťahanovské riadky 14, Košice", position: [21.2985, 48.754], entry_code: null }, // barrier
    7: { address: "Moyzesova 30, Košice", position: [21.2287, 48.7199], entry_code: "7340" }, // code
    8: { address: "Rastislavova 41, Košice", position: [21.2689, 48.7535], entry_code: null }, // barrier
    9: { address: "Belá 15, Košice", position: [21.117, 48.8], entry_code: null }, // free
    10: { address: "Krásna 12, Košice", position: [21.3188, 48.6725], entry_code: "1180" }, // code
    11: { address: "Hlavná 8, Margecany", position: [21.0074, 48.8947], entry_code: null }, // key_or_chip
    12: { address: "Boliarov 6, Košice", position: [21.4302, 48.8002], entry_code: null }, // free
    13: { address: "Bunetice 3, Košice", position: [21.3941, 48.8602], entry_code: null }, // key_or_chip
    14: { address: "Triedenie 20, Košice", position: [21.2508, 48.7344], entry_code: null }, // barrier
    15: { address: "Šaca 114, Košice", position: [21.202, 48.648], entry_code: null }, // free
    16: { address: "Barca 5, Košice", position: [21.252, 48.673], entry_code: "5231" }, // code
    17: { address: "Šebastovce 27, Košice", position: [21.2921, 48.6826], entry_code: null }, // doorman
    18: { address: "Pereš 9, Košice", position: [21.213, 48.729], entry_code: null }, // visitor_registration
    19: { address: "Nová Ves 31, Košice", position: [21.284, 48.744], entry_code: null }, // barrier
    20: { address: "Kavečany 12, Košice", position: [21.225, 48.7639], entry_code: "3374" }, // code
    21: { address: "22 Tomáša Garrigue Masaryka", position: [21.708976259, 48.627532077], entry_code: null }, // barrier
};
