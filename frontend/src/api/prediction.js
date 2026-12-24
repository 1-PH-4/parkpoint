import { mockPrediction } from "./mock/prediction";

const PREDICTION_SOURCE = import.meta.env.VITE_PREDICTION_SOURCE ?? "mock";

const isPair = (value) =>
    Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);

const isShare = (value) => Number.isFinite(value) && value >= 0 && value <= 1;

const isValidCell = (cell) =>
    isPair(cell?.position) && isShare(cell.taken) && isShare(cell.confidence);

// How likely the ParkPoint spots around the city are taken at `at` (ISO with an offset). It says nothing about the street.
// `cells` is a regular grid; places without enough data are missing from it.
// `is_mock` is true while the numbers come from made-up data.
export async function getPrediction(at, signal) {
    if (PREDICTION_SOURCE === "mock") {
        await Promise.resolve();
        signal.throwIfAborted();
        return mockPrediction(at);
    }

    if (PREDICTION_SOURCE !== "backend") {
        throw new Error(`Unsupported prediction source: ${PREDICTION_SOURCE}`);
    }

    const response = await fetch(
        `/api/predictions/availability?${new URLSearchParams({ at })}`,
        { signal },
    );

    if (!response.ok) {
        throw new Error(`Prediction request failed with status ${response.status}`);
    }

    const prediction = await response.json();

    if (
        !isPair(prediction?.cell_size) ||
        !Array.isArray(prediction.cells) ||
        !prediction.cells.every(isValidCell)
    ) {
        throw new Error("Invalid prediction response");
    }

    return prediction;
}
