import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Marker } from "maplibre-gl";

import { isPosition } from "./mapPosition";
import SpotPin from "./SpotPin";

// One pin = one MapLibre marker whose tip stands on `spot.position`. The position is drawn exactly as given:
// the server will later send a shifted one in the same field (design.md, Open question 18), so nothing is shifted here.
function SpotMarker({ map, spot, dimmed, onSpotClick }) {
    const [longitude, latitude] = spot.position;

    const [element] = useState(() => document.createElement("div"));

    useEffect(() => {
        const marker = new Marker({ element, anchor: "bottom" })
            .setLngLat([longitude, latitude])
            .addTo(map);

        return () => {
            marker.remove();
        };
    }, [map, element, longitude, latitude]);

    return createPortal(
        <button
            type="button"
            aria-label={spot.name}
            onClick={() => onSpotClick?.(spot.id)}
            className={"press block h-12 w-10 cursor-pointer p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-safe:animate-pin-in"+(dimmed?" pin-dimmed":"")}
        >
            <SpotPin />
        </button>,
        element,
    );
}

// All spot pins. They are drawn only after the tiles have loaded (`ready`), and they fade in (design.md, Map loading).
// `selectedId` is set while the spot card is open: every other pin is dimmed.
export default function SpotPins({ map, ready, spots, selectedId, onSpotClick }) {
    if (!map || !ready) return null;

    return spots
        .filter((spot) => spot && isPosition(spot.position))
        .map((spot) => (
            <SpotMarker key={spot.id} map={map} spot={spot} dimmed={selectedId !== undefined && spot.id !== selectedId} onSpotClick={onSpotClick} />
        ));
}
