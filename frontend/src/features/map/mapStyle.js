export const MAP_CENTER = [21.2611, 48.7164];
export const MAP_STYLE_URL =
    "https://tiles.openfreemap.org/styles/positron";

const ROAD_OUTLINE_WIDTH = 1;
const ROAD_OUTLINE_OPACITY = 0.6;
const PARKING_LABEL_MIN_ZOOM = 16;

export function getMapColors(container) {
    const styles = getComputedStyle(container);
    const token = (name) =>
        styles.getPropertyValue(`--color-${name}`).trim();

    return {
        surface: token("surface"),
        muted: token("surface-muted"),
        sunken: token("surface-sunken"),
        border: token("border"),
        borderStrong: token("border-strong"),
        inkMuted: token("ink-muted"),
        inkSubtle: token("ink-subtle"),
        spotFill: token("map-spot-fill"),
        spotStroke: token("map-spot-stroke"),
    };
}

function addRoadOutline(map, layer, colors) {
    if (
        layer.type !== "line" ||
        layer["source-layer"] !== "transportation" ||
        !/highway/.test(layer.id) ||
        /casing|subtle|railway|path|ferry/.test(layer.id) ||
        layer.paint?.["line-dasharray"] !== undefined
    ) {
        return;
    }

    const outline = {
        id: `${layer.id}-parkpoint-outline`,
        type: "line",
        source: layer.source,
        "source-layer": layer["source-layer"],
        layout: { ...layer.layout },
        paint: {
            "line-color": colors.borderStrong,
            "line-opacity": ROAD_OUTLINE_OPACITY,
            "line-gap-width": layer.paint?.["line-width"] ?? 1,
            "line-width": ROAD_OUTLINE_WIDTH,
        },
    };

    for (const property of ["filter", "minzoom", "maxzoom"]) {
        if (layer[property] !== undefined) {
            outline[property] = layer[property];
        }
    }

    if (layer.paint?.["line-offset"] !== undefined) {
        outline.paint["line-offset"] = layer.paint["line-offset"];
    }

    map.addLayer(outline, layer.id);
}

export function configureBasemap(map, container) {
    const colors = getMapColors(container);

    for (const layer of map.getStyle().layers) {
        const source = layer["source-layer"];

        if (["poi", "aerodrome_label", "mountain_peak"].includes(source)) {
            map.removeLayer(layer.id);
            continue;
        }

        if (layer.type === "raster") {
            map.setLayoutProperty(layer.id, "visibility", "none");
            continue;
        }

        if (layer.type === "background") {
            map.setPaintProperty(layer.id, "background-color", colors.muted);
        }

        if (layer.type === "fill") {
            let color = colors.muted;
            let opacity = 1;

            if (source === "water") {
                color = colors.inkSubtle;
                opacity = 0.5;
            } else if (source === "building") {
                color = colors.borderStrong;
                opacity = 0.24;
            } else if (["landcover", "park"].includes(source)) {
                color = colors.sunken;
            } else if (["transportation", "aeroway"].includes(source)) {
                color = colors.surface;
            }

            map.setPaintProperty(layer.id, "fill-color", color);
            map.setPaintProperty(layer.id, "fill-opacity", opacity);

            if (layer.paint?.["fill-outline-color"] !== undefined) {
                map.setPaintProperty(
                    layer.id,
                    "fill-outline-color",
                    source === "building" ? colors.borderStrong : colors.border,
                );
            }
        }

        if (layer.type === "line") {
            let color = colors.border;
            let opacity = 1;

            if (source === "waterway") {
                color = colors.inkSubtle;
                opacity = 0.65;
            } else if (source === "boundary") {
                color = colors.borderStrong;
                opacity = 0.45;
            } else if (["transportation", "aeroway"].includes(source)) {
                if (/railway/.test(layer.id)) {
                    color = colors.borderStrong;
                    opacity = 0.5;
                } else if (/casing/.test(layer.id)) {
                    color = colors.borderStrong;
                    opacity = ROAD_OUTLINE_OPACITY;
                } else if (/path/.test(layer.id)) {
                    color = colors.borderStrong;
                    opacity = 0.45;
                } else {
                    color = colors.surface;
                }
            }

            map.setPaintProperty(layer.id, "line-color", color);
            map.setPaintProperty(layer.id, "line-opacity", opacity);
            addRoadOutline(map, layer, colors);
        }

        if (layer.type === "symbol") {
            if (layer.layout?.["icon-image"] !== undefined) {
                map.setPaintProperty(layer.id, "icon-opacity", 0);
            }

            if (layer.layout?.["text-field"] !== undefined) {
                map.setPaintProperty(layer.id, "text-color", colors.inkMuted);
                map.setPaintProperty(layer.id, "text-halo-color", colors.surface);
                map.setPaintProperty(layer.id, "text-opacity", 0.85);
            }
        }
    }

    if (!map.getSource("openmaptiles")) {
        throw new Error("Missing parking vector source");
    }

    map.addLayer({
        id: "parking-labels",
        type: "symbol",
        source: "openmaptiles",
        "source-layer": "poi",
        minzoom: PARKING_LABEL_MIN_ZOOM,
        filter: [
            "any",
            ["==", ["get", "class"], "parking"],
            ["==", ["get", "subclass"], "parking"],
        ],
        layout: {
            "text-field": "P",
            "text-font": ["Noto Sans Bold"],
            "text-size": 14,
            "text-anchor": "center",
            "text-padding": 10,
            "text-allow-overlap": false,
            "text-ignore-placement": false,
        },
        paint: {
            "text-color": colors.inkMuted,
            "text-opacity": 0.8,
            "text-halo-color": colors.surface,
            "text-halo-width": 1.5,
        },
    });
}