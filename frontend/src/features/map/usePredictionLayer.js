import { useEffect } from "react";

import { predictionImage } from "./predictionImage";

const LAYER = "parkpoint-prediction";

// Draws the prediction over the base map and under its labels, so street names stay readable.
// `mapType` is a dependency because the satellite layer is added at the same place and would cover this one.
export default function usePredictionLayer(map, ready, prediction, mapType) {
    useEffect(() => {
        if (!map || !ready || !prediction?.cells.length) return;

        const styles = getComputedStyle(map.getContainer());
        const colors = ["easy", "mid", "hard"].map((name) =>
            styles.getPropertyValue(`--color-pred-${name}`),
        );
        const firstLabel = map.getStyle().layers.find((layer) => layer.type === "symbol");

        map.addSource(LAYER, { type: "image", ...predictionImage(prediction, colors) });
        map.addLayer(
            { id: LAYER, type: "raster", source: LAYER, paint: { "raster-fade-duration": 0 } },
            firstLabel?.id,
        );

        return () => {
            // After a failed base map the instance is already removed and has no style.
            if (!map.style) return;
            if (map.getLayer(LAYER)) map.removeLayer(LAYER);
            if (map.getSource(LAYER)) map.removeSource(LAYER);
        };
    }, [map, ready, prediction, mapType]);
}
