import { useCallback, useEffect, useState } from "react";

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
    recolorBasemap,
    TERRAIN_SOURCE,
} from "./mapStyle";
import { subscribeAppearance } from "../../api/appearance";

import { SATELLITE_SOURCE } from "./useMapType";

setWorkerUrl(workerUrl);

async function getJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(url + " " + response.status);
    }

    return response.json();
}

// The OpenFreeMap link is optional.
// OpenMapTiles and OpenStreetMap attribution stays visible.
// If loading TileJSON fails, use the original style URL.
async function loadStyle() {
    try {
        const style = await getJson(MAP_STYLE_URL);

        for (const source of Object.values(style.sources)) {
            if (source.type !== "vector" || !source.url) {
                continue;
            }

            const tileJson = await getJson(source.url);

            delete source.url;

            source.tiles = tileJson.tiles;
            source.minzoom = tileJson.minzoom;
            source.maxzoom = tileJson.maxzoom;

            source.attribution = (tileJson.attribution ?? "")
                .replace(/<a [^>]*>OpenFreeMap<\/a>\s*/, "");
        }

        return style;

    } catch {
        return MAP_STYLE_URL;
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
        const container = containerRef.current;

        setStatus("loading");

        // A canvas does not follow CSS variables by itself, so the colours are read again when the theme changes.
        const unsubscribe = subscribeAppearance(() => {
            if (configured) recolorBasemap(map, container);
        });

        const create = (style) => {
            if (disposed) return;

            try {
                map = new Map({
                    container: containerRef.current,
                    style,
                    center: MAP_CENTER,
                    zoom: 14,
                    attributionControl: false,
                });

                mapRef.current = map;

                map.addControl(
                    new AttributionControl({
                        compact: false,
                    }),
                    "bottom-left",
                );

                map.on("style.load", () => {
                    if (disposed) return;

                    try {
                        configureBasemap(
                            map,
                            containerRef.current,
                        );

                        configured = true;

                        setInstance(map);

                    } catch {
                        setStatus("error");
                    }
                });

                map.on("load", () => {
                    if (!disposed && configured) {
                        // Stays set: a later tile error must not hide the map again (mapTheme.css).
                        container.dataset.ready = "";
                        setStatus("ready");
                    }
                });

                map.on("error", (event) => {
                    if (disposed) return;

                    // Optional layers must not break
                    // the default map.
                    if (
                        event.sourceId === TERRAIN_SOURCE ||
                        event.sourceId === SATELLITE_SOURCE
                    ) {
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
        };

        loadStyle().then(create);

        return () => {
            disposed = true;
            unsubscribe();

            observer?.disconnect();

            map?.remove();

            delete container.dataset.ready;

            mapRef.current = null;
        };
    }, [attempt, containerRef, mapRef]);

    // Stable: it travels to the parent with onMapState, which must not fire on every render.
    const retry = useCallback(() => {
        setInstance(null);

        setAttempt((value) => value + 1);
    }, []);

    return {
        instance,
        status,
        retry,
    };
}