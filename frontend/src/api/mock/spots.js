import { strings } from "../../lib/strings";

// Local demo data. Positions use [longitude, latitude].
export const mockSpots = [
    {
        id: 1,
        name: strings.map.demoSpot,
        position: [21.251254255, 48.718950849],
        price: 2.5,
    },
];

// Development scenarios: "success", "empty", "error".
export const mockSpotsMode = "success";