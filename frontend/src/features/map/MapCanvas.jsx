import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Marker, Popup } from "maplibre-gl";

import "maplibre-gl/dist/maplibre-gl.css";

import { strings } from "../../lib/strings";
import MapMessage from "./MapMessage";
import MapPositionMarkers from "./MapPositionMarkers";
import useMapInstance from "./useMapInstance";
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
                                      mode = "browse",
                                      bookedSpot = null,
                                      onSpotClick,
                                  }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const previousFocusRef = useRef(null);
    const [searchElement] = useState(() => {
        const element = document.createElement("button");

        element.type = "button";
        element.setAttribute(
            "aria-label",
            strings.map.searchResult,
        );
        element.className =
            "flex h-touch w-touch items-center justify-center rounded-full border-2 border-ink bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

        return element;
    });

    const { instance, status, retry } = useMapInstance(
        containerRef,
        mapRef,
    );

    const targetPosition = mode === "booked"
        ? bookedSpot?.position
        : focusPosition ?? selectedPosition;

    const validTarget = isPosition(targetPosition);
    const targetLongitude = validTarget ? targetPosition[0] : null;
    const targetLatitude = validTarget ? targetPosition[1] : null;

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

    useEffect(() => {
        if (!instance || instance !== mapRef.current) return;

        if (targetLongitude === null || targetLatitude === null) {
            previousFocusRef.current = null;
            return;
        }

        const previous = previousFocusRef.current;

        const enteringBooked = mode === "booked" && (
            previous?.map !== instance ||
            previous?.mode !== "booked"
        );

        const requestedZoom = mode === "booked"
            ? instance.getZoom() + (enteringBooked ? 1 : 0)
            : 17;

        const zoom = Math.max(
            instance.getMinZoom(),
            Math.min(instance.getMaxZoom(), requestedZoom),
        );

        instance.flyTo({
            center: [targetLongitude, targetLatitude],
            zoom,
            duration: window.matchMedia(
                "(prefers-reduced-motion: reduce)",
            ).matches ? 0 : 1200,
        });

        previousFocusRef.current = {
            map: instance,
            mode,
        };

        return () => {
            if (instance === mapRef.current) {
                instance.stop();
            }
        };
    }, [instance, mode, targetLongitude, targetLatitude]);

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
                    userPosition={userPosition}
                    bookedSpot={bookedSpot}
                />
            )}

            {online && status !== "ready" && (
                <div className="absolute inset-x-4 top-4 z-10 mx-auto max-w-xl">
                    <MapMessage
                        status={status}
                        onRetry={
                            status === "error"
                                ? retry
                                : undefined
                        }
                    >
                        {status === "error"
                            ? strings.map.basemapError
                            : strings.map.basemapLoading}
                    </MapMessage>
                </div>
            )}
        </>
    );
}
