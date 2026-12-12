// The owner's own listings. status: "active", "paused" or "incomplete".
// Positions are not sent here: the owner knows their own address, and `address` is shown only to the owner.
export const mockOwnerSpots = [
    {
        id: 1,
        name: "Parkovisko Mlynská",
        address: "Mlynská 12",
        city: "Košice",
        price: 0.8,
        status: "active",
        photos: [],
    },
    {
        id: 2,
        name: "Garáž Hlavná",
        address: "Hlavná 68",
        city: "Košice",
        price: 1.1,
        status: "active",
        photos: [],
    },
];
