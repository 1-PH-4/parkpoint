import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Marker, Popup } from "maplibre-gl";
import { MapPin, Minus, Plus } from "@phosphor-icons/react";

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
        element.setAttribute("aria-label", strings.map.searchResult);
        element.className =
            "flex h-touch w-touch items-center justify-center border-0 bg-transparent text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

        return element;
    });

    useEffect(() => {
        if (!instance || instance !== mapRef.current) return;

        const detach = attachSpotLayers(
            instance,
            spots,
            containerRef.current,
        );

        return () => {
            // Map removal already releases its layers and handlers.
            if (instance === mapRef.current) detach();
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

        const marker = new Marker({
            element: searchElement,
            anchor: "bottom",
        })
            .setLngLat(selectedPosition)
            .setPopup(
                new Popup({ closeButton: false })
                    .setText(selectedAddress),
            )
            .addTo(instance);

        instance.flyTo({
            center: selectedPosition,
            zoom: 17,
            duration: 1200,
        });

        return () => marker.remove();
    }, [instance, selectedPosition, selectedAddress, searchElement]);

    const controlsDisabled =
        !instance || instance !== mapRef.current;

    return (
        <>
            <div
                ref={containerRef}
                className="h-full w-full"
                aria-label={strings.nav.map}
            />

            {createPortal(
                <MapPin
                    size={32}
                    weight="bold"
                    aria-hidden="true"
                />,
                searchElement,
            )}

            <div
                role="group"
                aria-label={strings.nav.map}
                className="absolute bottom-16 right-4 z-10 flex flex-col overflow-hidden rounded-md border border-border-strong bg-surface"
            >
                <button
                    type="button"
                    aria-label={strings.map.zoomIn}
                    disabled={controlsDisabled}
                    onClick={() => mapRef.current?.zoomIn()}
                    className="flex h-touch w-touch items-center justify-center text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:text-ink-subtle"
                >
                    <Plus size={20} weight="bold" aria-hidden="true" />
                </button>

                <div className="border-t border-border" />

                <button
                    type="button"
                    aria-label={strings.map.zoomOut}
                    disabled={controlsDisabled}
                    onClick={() => mapRef.current?.zoomOut()}
                    className="flex h-touch w-touch items-center justify-center text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:text-ink-subtle"
                >
                    <Minus size={20} weight="bold" aria-hidden="true" />
                </button>
            </div>

            {online && status !== "ready" && (
                <div className="absolute inset-x-4 top-4 z-10 mx-auto max-w-xl">
                    <MapMessage
                        status={status}
                        onRetry={status === "error" ? retry : undefined}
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