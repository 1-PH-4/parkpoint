import { mockSpots, mockSpotsMode } from "./mock/spots";
import { MAP_CENTER } from "../lib/mapDefaults";

const MAPY_API_KEY = import.meta.env.VITE_MAPY_API_KEY;
const SPOTS_SOURCE = import.meta.env.VITE_SPOTS_SOURCE ?? "mock";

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

export async function getSpots(signal, searchPosition = null) {
    if (SPOTS_SOURCE === "backend") {
        const [longitude, latitude] = searchPosition ?? MAP_CENTER;
        const params = new URLSearchParams({
            center_latitude: String(latitude),
            center_longitude: String(longitude),
            radius_m: "50000",
            limit: "100",
        });
        const response = await fetch(
            `/api/spots/nearby?${params}`,
            { signal },
        );

        if (!response.ok) {
            throw new Error(`Nearby spot request failed with status ${response.status}`);
        }

        const spots = await response.json();
        if (!Array.isArray(spots) || !spots.every(isValidSpot)) {
            throw new Error("Invalid nearby spot response");
        }

        return spots;
    }

    if (SPOTS_SOURCE !== "mock") {
        throw new Error(`Unsupported spot data source: ${SPOTS_SOURCE}`);
    }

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
        preferNear: `${MAP_CENTER[0]},${MAP_CENTER[1]}`,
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