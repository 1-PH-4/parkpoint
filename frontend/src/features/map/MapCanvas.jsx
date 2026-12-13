import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Marker, Popup } from "maplibre-gl";

import "maplibre-gl/dist/maplibre-gl.css";

import { strings } from "../../lib/strings";
import MapMessage from "./MapMessage";
import MapPositionMarkers from "./MapPositionMarkers";
import useMapInstance from "./useMapInstance";
import useMapCamera from "./useMapCamera";
import { attachSpotLayers } from "./spotLayers";
import { isPosition } from "./mapPosition";

const EMPTY_SPOTS = [];

export default function MapCanvas({
                                      spots = EMPTY_SPOTS,
                                      online = navigator.onLine,
                                      selectedPosition = null,
                                      selectedAddress = "",
                                      userPosition = null,
                                      focusPosition = null,
                                      focusKey = 0,
                                      mode = "browse",
                                      bookedSpot = null,
                                      onSpotClick,
                                      onMapState,
                                  }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);

    const [searchElement] = useState(() => {
        const element = document.createElement("button");

        element.type = "button";
        element.setAttribute("aria-label", strings.map.searchResult);
        element.className =
            "flex h-touch w-touch items-center justify-center rounded-full border-2 border-ink bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

        return element;
    });

    const { instance, status, retry } = useMapInstance(
        containerRef,
        mapRef,
    );

    // The parent resolves the position once (SpotMap), so there is no second geolocation request here.
    const currentPosition = isPosition(userPosition) ? userPosition : null;

    const targetPosition = mode === "booked"
        ? bookedSpot?.position
        : isPosition(focusPosition)
            ? focusPosition
            : selectedPosition;

    // Tell SpotMap about the map and its loading status (the attribution row lives outside the canvas).
    useEffect(() => {
        onMapState?.({ instance, status });
    }, [instance, status, onMapState]);

    useMapCamera({
        instance,
        mapRef,
        mode,
        targetPosition,
        focusKey,
        userPosition: currentPosition,
    });

    useEffect(() => {
        if (
            !instance ||
            instance !== mapRef.current ||
            mode !== "browse" ||
            !isPosition(selectedPosition)
        ) {
            return;
        }

        const popup = new Popup({
            closeButton: false,
        }).setText(selectedAddress);

        const marker = new Marker({
            element: searchElement,
            anchor: "center",
        })
            .setLngLat(selectedPosition)
            .setPopup(popup)
            .addTo(instance);

        return () => {
            marker.remove();
        };
    }, [
        instance,
        mode,
        selectedPosition,
        selectedAddress,
        searchElement,
    ]);

    useEffect(() => {
        if (
            !instance ||
            instance !== mapRef.current ||
            mode !== "browse"
        ) {
            return;
        }

        const detach = attachSpotLayers(
            instance,
            spots,
            containerRef.current,
            onSpotClick,
        );

        return () => {
            if (instance === mapRef.current) {
                detach();
            }
        };
    }, [instance, spots, mode, onSpotClick]);

    return (
        <>
            <div
                ref={containerRef}
                className="h-full w-full"
                aria-label={strings.nav.map}
            />

            {createPortal(
                <span
                    className="size-3 rounded-full bg-ink"
                    aria-hidden="true"
                />,
                searchElement,
            )}

            {instance && instance === mapRef.current && (
                <MapPositionMarkers
                    map={instance}
                    mode={mode}
                    userPosition={currentPosition}
                    bookedSpot={bookedSpot}
                />
            )}

            {online && status === "error" && (
                <div className="absolute inset-x-4 top-4 z-10 mx-auto max-w-xl">
                    <MapMessage status="error" onRetry={retry}>
                        {strings.map.basemapError}
                    </MapMessage>
                </div>
            )}
        </>
    );
}