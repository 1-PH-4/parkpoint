import { useEffect, useState } from "react";

import { isInArea, predictionImage } from "./predictionImage";

const LAYER = "parkpoint-prediction";

function removeLayer(map) {
    // After a failed base map the instance is already removed and has no style.
    if (!map.style) return;
    if (map.getLayer(LAYER)) map.removeLayer(LAYER);
    if (map.getSource(LAYER)) map.removeSource(LAYER);
}

// [west, south, east, north] of what is on the screen, and the same with one more screen on every side.
function viewOf(map) {
    const bounds = map.getBounds();
    const [west, south, east, north] = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()];
    const width = east - west;
    const height = north - south;

    return {
        screen: [west, south, east, north],
        around: [west - width, south - height, east + width, north + height],
    };
}

// Draws the prediction over the base map and under its labels, so street names stay readable. Only the part around the screen
// is drawn, again after every move of the map. Returns true when nothing on the screen has a colour.
// `mapType` is a dependency because the satellite layer is added at the same place and would cover this one.
export default function usePredictionLayer(map, ready, prediction, mapType) {
    const visible = Boolean(map && ready && prediction?.cells.length);
    const [nothingInView, setNothingInView] = useState(false);

    useEffect(() => {
        if (!visible) return;

        return () => removeLayer(map);
    }, [map, visible, mapType]);

    // Another hour or place only replaces the picture, so the map does not blink while stepping through the day.
    useEffect(() => {
        if (!visible) return;

        const styles = getComputedStyle(map.getContainer());
        const colors = ["easy", "mid", "hard"].map((name) =>
            styles.getPropertyValue(`--color-pred-${name}`),
        );

        const draw = () => {
            const { screen, around } = viewOf(map);
            const image = predictionImage(prediction, colors, around);
            const source = map.getSource(LAYER);

            setNothingInView(!prediction.cells.some((cell) => isInArea(cell, screen)));

            if (!image) {
                removeLayer(map);
            } else if (source) {
                source.updateImage(image);
            } else {
                const firstLabel = map.getStyle().layers.find((layer) => layer.type === "symbol");

                map.addSource(LAYER, { type: "image", ...image });
                map.addLayer(
                    { id: LAYER, type: "raster", source: LAYER, paint: { "raster-fade-duration": 0 } },
                    firstLabel?.id,
                );
            }
        };

        draw();
        map.on("moveend", draw);

        return () => map.off("moveend", draw);
    }, [map, visible, prediction, mapType]);

    return visible && nothingInView;
}
