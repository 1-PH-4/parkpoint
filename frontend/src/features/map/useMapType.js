import { useEffect, useState } from "react";

import { recolorBasemap } from "./mapStyle";

export const SATELLITE_SOURCE = "parkpoint-aerial";

const KEY = import.meta.env.VITE_MAPY_API_KEY?.trim();

export default function useMapType(map) {
    const [choice, setChoice] = useState("default");

    const error = choice === "error";
    const mapType = error ? "default" : choice;

    function setMapType(value) {
        setChoice(
            value === "satellite" && !KEY
                ? "error"
                : value
        );
    }

    useEffect(() => {
        if (!error) return;

        const timer = setTimeout(() => {
            setChoice("default");
        }, 5000);

        return () => clearTimeout(timer);
    }, [error]);

    useEffect(() => {
        if (!map || mapType !== "satellite") {
            return;
        }

        const fail = (event) => {
            if (event.sourceId === SATELLITE_SOURCE) {
                setChoice("error");
            }
        };

        map.on("error", fail);

        // The satellite map is the same in both themes: the light map colours while it is on (mapTheme.css).
        const container = map.getContainer();
        container.dataset.satellite = "";
        recolorBasemap(map, container);

        try {
            const firstLabel = map.getStyle().layers.find(
                (layer) => layer.type === "symbol",
            );

            map.addSource(SATELLITE_SOURCE, {
                type: "raster",

                tiles: [
                    "https://api.mapy.com/v1/maptiles/aerial/256/{z}/{x}/{y}?apikey=" +
                    encodeURIComponent(KEY),
                ],

                tileSize: 256,
                maxzoom: 19,
            });

            map.addLayer(
                {
                    id: SATELLITE_SOURCE,
                    type: "raster",
                    source: SATELLITE_SOURCE,

                    paint: {
                        "raster-fade-duration": 200,
                    },
                },
                firstLabel?.id,
            );

        } catch {
            setChoice("error");
        }

        return () => {
            map.off("error", fail);

            if (map.getLayer(SATELLITE_SOURCE)) {
                map.removeLayer(SATELLITE_SOURCE);
            }

            if (map.getSource(SATELLITE_SOURCE)) {
                map.removeSource(SATELLITE_SOURCE);
            }

            delete container.dataset.satellite;
            recolorBasemap(map, container);
        };
    }, [map, mapType]);

    return {
        mapType,
        setMapType,
        satelliteError: error,
    };
}