import { mockSpots, mockSpotsMode } from "./mock/spots";

const MAPY_API_KEY = import.meta.env.VITE_MAPY_API_KEY;

function isValidSpot(spot) {
    return (
        spot &&
        (typeof spot.id === "number" || typeof spot.id === "string") &&
        typeof spot.name === "string" &&
        Number.isFinite(spot.price) &&
        spot.price >= 0 &&
        Array.isArray(spot.position) &&
        spot.position.length === 2 &&
        Number.isFinite(spot.position[0]) &&
        Number.isFinite(spot.position[1]) &&
        Math.abs(spot.position[0]) <= 180 &&
        Math.abs(spot.position[1]) <= 90
    );
}

export async function getSpots(signal) {
    // Replace this mock implementation once the real API is agreed.
    await Promise.resolve();
    signal.throwIfAborted();

    if (mockSpotsMode === "error") {
        throw new Error("Mock spots request failed");
    }

    const spots = mockSpotsMode === "empty" ? [] : mockSpots;

    if (!spots.every(isValidSpot)) {
        throw new Error("Invalid mock spot data");
    }

    return structuredClone(spots);
}

function hasValidPosition(place) {
    const latitude = place?.position?.lat;
    const longitude = place?.position?.lon;

    return (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        Math.abs(latitude) <= 90 &&
        Math.abs(longitude) <= 180
    );
}

export async function searchAddresses(query, signal) {
    if (!MAPY_API_KEY) {
        const error = new Error("Address search is not configured");
        error.code = "SEARCH_UNAVAILABLE";
        throw error;
    }

    const params = new URLSearchParams({
        apikey: MAPY_API_KEY,
        query,
        limit: "5",
        lang: "sk",
        locality: "SK",
        preferNear: "21.2611,48.7164",
    });

    const response = await fetch(
        `https://api.mapy.com/v1/suggest?${params}`,
        { signal },
    );

    if (!response.ok) {
        throw new Error("Address search failed");
    }

    const data = await response.json();

    if (!Array.isArray(data.items)) {
        throw new Error("Invalid address search response");
    }

    // The only place Mapy.com { lat, lon } becomes MapLibre [longitude, latitude].
    return data.items.filter(hasValidPosition).map((item) => ({
        name: item.name,
        location: item.location,
        position: [item.position.lon, item.position.lat],
    }));
}