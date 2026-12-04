import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Marker, Popup } from "maplibre-gl";
import { MapPinIcon } from "@phosphor-icons/react";

import "maplibre-gl/dist/maplibre-gl.css";

import { strings } from "../../lib/strings";
import MapMessage from "./MapMessage";
import useMapInstance from "./useMapInstance";
import { attachSpotLayers } from "./spotLayers";

export default function MapCanvas({
                                      spots,
                                      online,
                                      selectedPosition,
                                      selectedAddress,
                                  }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);

    const { instance, status, retry } = useMapInstance(
        containerRef,
        mapRef,
    );

    const [searchElement] = useState(() => {
        const element = document.createElement("button");

        element.type = "button";
        element.setAttribute(
            "aria-label",
            strings.map.searchResult,
        );

        element.className =
            "flex h-touch w-touch items-center justify-center border-0 bg-transparent text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

        return element;
    });

    useEffect(() => {
        if (!instance || instance !== mapRef.current) {
            return;
        }

        const detach = attachSpotLayers(
            instance,
            spots,
            containerRef.current,
        );

        return () => {
            if (instance === mapRef.current) {
                detach();
            }
        };
    }, [instance, spots]);

    useEffect(() => {
        if (
            !instance ||
            instance !== mapRef.current ||
            !selectedPosition
        ) {
            return;
        }

        const popup = new Popup({
            closeButton: false,
        }).setText(selectedAddress);

        const marker = new Marker({
            element: searchElement,
            anchor: "bottom",
        })
            .setLngLat(selectedPosition)
            .setPopup(popup)
            .addTo(instance);

        instance.flyTo({
            center: selectedPosition,
            zoom: 17,
            duration: 1200,
        });

        return () => {
            marker.remove();
        };
    }, [
        instance,
        selectedPosition,
        selectedAddress,
        searchElement,
    ]);

    return (
        <>
            <div
                ref={containerRef}
                className="h-full w-full"
                aria-label={strings.nav.map}
            />

            {createPortal(
                <MapPinIcon
                    size={32}
                    weight="bold"
                    aria-hidden="true"
                />,
                searchElement,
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