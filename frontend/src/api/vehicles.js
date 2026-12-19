import { mockVehicles, mockVehiclesMode } from "./mock/vehicles";

// The customer's saved vehicles. shortcut: reads the mock list; becomes an api call with the backend.
export async function getVehicles(signal) {
    await Promise.resolve();
    signal.throwIfAborted();

    if (mockVehiclesMode === "error") throw new Error("Mock vehicles request failed");
    return structuredClone(mockVehiclesMode === "empty" ? [] : mockVehicles);
}
