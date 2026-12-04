import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Marker } from "maplibre-gl";
import { MapPinIcon } from "@phosphor-icons/react";

import { isPosition } from "./mapPosition";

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
            offset: booked ? [0, 4] : [0, 0],
        })
            .setLngLat([longitude, latitude])
            .addTo(map);

        return () => {
            marker.remove();
        };
    }, [map, element, longitude, latitude, booked]);

    return createPortal(
        booked ? (
            <div className="relative size-15">
                <div
                    className="absolute bottom-1 left-1/2 size-7.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-map-pin-ground"
                />

                <MapPinIcon
                    size={60}
                    weight="fill"
                    aria-hidden="true"
                    className="relative z-10 block text-accent"
                />
            </div>
        ) : (
            <svg
                width="30"
                height="30"
                viewBox="0 0 30 30"
                aria-hidden="true"
                className="block"
            >
                <circle
                    cx="15"
                    cy="15"
                    r="15"
                    className="fill-map-user-halo"
                />

                <circle
                    cx="15"
                    cy="15"
                    r="11"
                    className="fill-surface"
                />

                <circle
                    cx="15"
                    cy="15"
                    r="8"
                    className="fill-ink"
                />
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

    if (mode === "booked") {
        if (!isPosition(bookedSpot?.position)) return null;

        return (
            <PositionMarker
                key="booked"
                map={map}
                position={bookedSpot.position}
                booked
            />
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