import { useEffect, useState } from "react";

import {
    Map,
    AttributionControl,
    setWorkerUrl,
} from "maplibre-gl";

import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

import {
    configureBasemap,
    MAP_CENTER,
    MAP_STYLE_URL,
    TERRAIN_SOURCE,
} from "./mapStyle";

setWorkerUrl(workerUrl);

class CollapsedAttributionControl extends AttributionControl {
    constructor() {
        super();

        this.options = {
            ...this.options,
            compact: true,
        };
    }

    onAdd(map) {
        const container = super.onAdd(map);

        container.classList.add("maplibregl-compact");
        container.classList.remove("maplibregl-compact-show");
        container.removeAttribute("open");

        return container;
    }
}

export default function useMapInstance(containerRef, mapRef) {
    const [instance, setInstance] = useState(null);
    const [status, setStatus] = useState("loading");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let map;
        let observer;
        let disposed = false;
        let configured = false;

        setStatus("loading");

        try {
            map = new Map({
                container: containerRef.current,
                style: MAP_STYLE_URL,
                center: MAP_CENTER,
                zoom: 14,
                attributionControl: false,
            });

            mapRef.current = map;

            map.addControl(
                new CollapsedAttributionControl(),
                "bottom-left",
            );

            map.on("style.load", () => {
                if (disposed) return;

                try {
                    configureBasemap(map, containerRef.current);

                    configured = true;
                    setInstance(map);
                } catch {
                    setStatus("error");
                }
            });

            map.on("load", () => {
                if (!disposed && configured) {
                    setStatus("ready");
                }
            });

            map.on("error", (event) => {
                if (disposed) return;

                // Elevation is optional; the base map remains usable.
                if (event.sourceId === TERRAIN_SOURCE) {
                    return;
                }

                setStatus("error");
            });

            observer = new ResizeObserver(() => {
                if (!disposed) {
                    map.resize();
                }
            });

            observer.observe(containerRef.current);
        } catch {
            setStatus("error");
        }

        return () => {
            disposed = true;

            observer?.disconnect();
            map?.remove();

            mapRef.current = null;
        };
    }, [attempt, containerRef, mapRef]);

    const retry = () => {
        setInstance(null);
        setAttempt((value) => value + 1);
    };

    return {
        instance,
        status,
        retry,
    };
}