import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Marker } from "maplibre-gl";

import { isPosition } from "./mapPosition";
import SpotPin from "./SpotPin";

function PositionMarker({ map, position, booked = false }) {
    const longitude = position[0];
    const latitude = position[1];

    const [element] = useState(() => {
        const node = document.createElement("div");

        node.className = "pointer-events-none";
        node.setAttribute("aria-hidden", "true");

        return node;
    });

    useEffect(() => {
        const marker = new Marker({
            element,
            anchor: booked ? "bottom" : "center",
        })
            .setLngLat([longitude, latitude])
            .addTo(map);

        return () => {
            marker.remove();
        };
    }, [map, element, longitude, latitude, booked]);

    return createPortal(
        booked ? (
            // The booked pin (mockup 2e): the 50 x 60 pin and a flat ground mark centred on its tip.
            <div className="relative h-15 w-12.5">
                <div className="absolute -bottom-1.75 left-1/2 h-3.5 w-7 -translate-x-1/2 rounded-full bg-map-pin-ground"/>
                <div className="relative"><SpotPin width={50} height={60}/></div>
            </div>
        ) : (
            <svg
                width="42"
                height="42"
                viewBox="0 0 42 42"
                aria-hidden="true"
                className="block"
            >
                <circle cx="21" cy="21" r="21" className="fill-map-user-halo" />
                <circle cx="21" cy="21" r="11" className="fill-fixed-white drop-shadow-user-dot" />
                <circle cx="21" cy="21" r="8" className="fill-user-dot" />
            </svg>
        ),
        element,
    );
}

export default function MapPositionMarkers({
                                               map,
                                               mode,
                                               userPosition,
                                               bookedSpot,
                                           }) {
    if (!map) return null;

    // After payment the map shows the user dot and the one booked pin.
    if (mode === "booked") {
        return (
            <>
                {isPosition(userPosition) && <PositionMarker key="user" map={map} position={userPosition} />}
                {isPosition(bookedSpot?.position) && (
                    <PositionMarker key="booked" map={map} position={bookedSpot.position} booked />
                )}
            </>
        );
    }

    if (!isPosition(userPosition)) return null;

    return (
        <PositionMarker
            key="user"
            map={map}
            position={userPosition}
        />
    );
}