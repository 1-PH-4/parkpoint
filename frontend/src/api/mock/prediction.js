import { minutesOfDay, weekday } from "../../lib/formatDate";
import { mockSpots } from "./spots";

// The shape of GET /api/predictions/availability. The numbers are made up: districts near the main street
// fill up during working hours, the others in the evening. The real ones come from the trained model.
const CELL_SIZE = [0.00225, 0.0015];
const REACH = 5; // cells around a spot
const CENTRE = [21.2582, 48.7203];

function takenAt(position, at) {
    const hour = minutesOfDay(at) / 60;
    const workday = weekday(at) % 6 !== 0;
    const nearCentre = Math.hypot((position[0] - CENTRE[0]) * 0.66, position[1] - CENTRE[1]) < 0.012;
    const peak = nearCentre ? 11 : 21;
    const height = nearCentre && !workday ? 0.45 : 0.85;

    return 0.1 + height * Math.exp(-((hour - peak) ** 2) / 30);
}

export function mockPrediction(at) {
    const cells = new Map();

    for (const { position } of mockSpots) {
        const taken = takenAt(position, at);
        const column = Math.round(position[0] / CELL_SIZE[0]);
        const row = Math.round(position[1] / CELL_SIZE[1]);

        for (let x = column - REACH; x <= column + REACH; x++) {
            for (let y = row - REACH; y <= row + REACH; y++) {
                const weight = Math.exp(-((x - column) ** 2 + (y - row) ** 2) / 5);
                const cell = cells.get(`${x},${y}`) ?? { x, y, weight: 0, sum: 0 };

                cell.weight += weight;
                cell.sum += weight * taken;
                cells.set(`${x},${y}`, cell);
            }
        }
    }

    return {
        at,
        cell_size: CELL_SIZE,
        is_mock: true,
        cells: [...cells.values()]
            .filter((cell) => cell.weight > 0.15)
            .map((cell) => ({
                position: [cell.x * CELL_SIZE[0], cell.y * CELL_SIZE[1]],
                taken: Math.min(1, cell.sum / cell.weight),
                confidence: Math.min(1, (cell.weight - 0.15) / 0.6),
            })),
    };
}
