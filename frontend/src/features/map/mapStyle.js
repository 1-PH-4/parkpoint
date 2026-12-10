/*
DARKMODE — uložená tmavá verzia

import "./mapTheme.css";

export const MAP_CENTER = [21.2611, 48.7164];

export const MAP_STYLE_URL =
    "https://tiles.openfreemap.org/styles/positron";

export const TERRAIN_SOURCE = "parkpoint-elevation";

const BUILDING_MIN_ZOOM = 14;
const PARKING_MIN_ZOOM = 16;

const VECTOR_SOURCE = "openmaptiles";

const SURFACE_SOURCE = "parkpoint-surfaces";
const SURFACE_DATA_ZOOM = 13;

const SETTLEMENT_SOURCE = "parkpoint-settlements";
const SETTLEMENT_DATA_ZOOM = 6;

export function getMapColors(container) {
    const styles = getComputedStyle(container);

    const token = (name) =>
        styles.getPropertyValue(`--color-${name}`).trim();

    return {
        ground: token("map-ground"),
        urban: token("map-urban"),
        forest: token("map-forest"),
        park: token("map-park"),
        meadow: token("map-meadow"),
        farmland: token("map-farmland"),
        rock: token("map-rock"),
        sand: token("map-sand"),
        ice: token("map-ice"),
        paved: token("map-paved"),

        water: token("map-water"),
        waterLabel: token("map-water-label"),

        road: token("map-road"),
        majorRoad: token("map-major-road"),
        path: token("map-path"),

        building: token("map-building"),
        buildingEdge: token("map-building-edge"),

        text: token("map-text"),
        mutedText: token("map-muted-text"),
        halo: token("map-label-halo"),

        hillShadow: token("map-hill-shadow"),
        hillLight: token("map-hill-light"),
        hillAccent: token("map-hill-accent"),

        spotFill: token("map-spot-fill"),
        spotStroke: token("map-spot-stroke"),
    };
}

function addSettlementSource(map) {
    if (map.getSource(SETTLEMENT_SOURCE)) {
        return;
    }

    // Low-zoom residential polygons provide a continuous city footprint.
    // These are built-up areas, not administrative district boundaries.
    map.addSource(SETTLEMENT_SOURCE, {
        ...map.getStyle().sources[VECTOR_SOURCE],
        maxzoom: SETTLEMENT_DATA_ZOOM,
    });
}

function addSurfaceSource(map) {
    if (map.getSource(SURFACE_SOURCE)) {
        return;
    }

    const source = map.getStyle().sources[VECTOR_SOURCE];

    // Reuse the same surface geometry above this zoom.
    // Roads, buildings and parking labels retain their full detail.
    map.addSource(SURFACE_SOURCE, {
        ...source,
        maxzoom: SURFACE_DATA_ZOOM,
    });
}

function addSurfaceLayers(map, colors) {
    const before = map.getStyle().layers.find(
        (layer) => layer.type !== "background",
    )?.id;

    map.addLayer(
        {
            id: "parkpoint-settlement-base",
            type: "fill",
            source: SETTLEMENT_SOURCE,
            "source-layer": "landuse",
            filter: ["==", ["get", "class"], "residential"],
            paint: {
                "fill-color": colors.urban,
                "fill-opacity": 1,
            },
        },
        before,
    );

    map.addLayer(
        {
            id: "parkpoint-landuse",
            type: "fill",
            source: SURFACE_SOURCE,
            "source-layer": "landuse",

            // Broad settlement districts can contain fields and forests.
            filter: [
                "in",
                ["get", "class"],
                [
                    "literal",
                    [
                        "residential",
                        "commercial",
                        "industrial",
                        "retail",
                        "garages",
                        "railway",
                        "bus_station",
                        "school",
                        "university",
                        "kindergarten",
                        "college",
                        "library",
                        "hospital",
                        "quarry",
                    ],
                ],
            ],

            paint: {
                "fill-color": [
                    "match",
                    ["get", "class"],
                    "quarry",
                    colors.rock,
                    colors.urban,
                ],
                "fill-opacity": 1,
            },
        },
        before,
    );

    // Colour physical vegetation, never an entire protected-area boundary.
    map.addLayer(
        {
            id: "parkpoint-landcover",
            type: "fill",
            source: SURFACE_SOURCE,
            "source-layer": "landcover",
            filter: [
                "in",
                ["get", "class"],
                [
                    "literal",
                    [
                        "wood",
                        "grass",
                        "wetland",
                        "farmland",
                        "rock",
                        "sand",
                        "ice",
                    ],
                ],
            ],
            paint: {
                "fill-color": [
                    "match",
                    ["get", "class"],

                    "wood",
                    colors.forest,

                    "grass",
                    colors.meadow,

                    "wetland",
                    colors.park,

                    "farmland",
                    colors.farmland,

                    "rock",
                    colors.rock,

                    "sand",
                    colors.sand,

                    "ice",
                    colors.ice,

                    colors.meadow,
                ],
                "fill-opacity": 1,
            },
        },
        before,
    );

    const roadAnchor = map.getStyle().layers.find(
        (layer) =>
            layer.type === "line" ||
            layer.type === "symbol" ||
            layer["source-layer"] === "building",
    )?.id;

    map.addLayer(
        {
            id: "parkpoint-paved-areas",
            type: "fill",
            source: SURFACE_SOURCE,
            "source-layer": "transportation",
            minzoom: 12,
            filter: [
                "all",
                ["==", ["geometry-type"], "Polygon"],
                ["!=", ["get", "brunnel"], "tunnel"],
                [
                    "any",
                    [
                        "in",
                        ["get", "class"],
                        ["literal", ["path", "pedestrian"]],
                    ],
                    ["==", ["get", "subclass"], "pedestrian"],
                ],
            ],
            paint: {
                "fill-color": colors.paved,
                "fill-opacity": 1,
            },
        },
        roadAnchor,
    );
}

function styleFill(map, layer, colors) {
    const source = layer["source-layer"];

    const color = source === "water"
        ? colors.water
        : source === "building"
            ? colors.building
            : colors.paved;

    map.setPaintProperty(layer.id, "fill-color", color);
    map.setPaintProperty(layer.id, "fill-opacity", 1);

    if (
        source === "building" ||
        layer.paint?.["fill-outline-color"] !== undefined
    ) {
        map.setPaintProperty(
            layer.id,
            "fill-outline-color",
            source === "building" ? colors.buildingEdge : color,
        );
    }
}

function styleLine(map, layer, colors) {
    const source = layer["source-layer"];

    let color = colors.path;
    let opacity = 0.6;

    if (source === "waterway") {
        color = colors.water;
        opacity = 1;
    } else if (source === "boundary") {
        opacity = 0.25;
    } else if (["transportation", "aeroway"].includes(source)) {
        const major = /motorway|major|trunk/.test(layer.id);
        const path = /path|railway/.test(layer.id);

        color = major
            ? colors.majorRoad
            : path
                ? colors.path
                : colors.road;

        opacity = major ? 0.85 : 0.65;

        const width = major
            ? [
                "interpolate",
                ["linear"],
                ["zoom"],
                8, 0.6,
                12, 1.3,
                15, 2.4,
                18, 8,
            ]
            : path
                ? [
                    "interpolate",
                    ["linear"],
                    ["zoom"],
                    12, 0.35,
                    15, 0.7,
                    18, 1.8,
                ]
                : [
                    "interpolate",
                    ["linear"],
                    ["zoom"],
                    8, 0.25,
                    12, 0.55,
                    15, 1.3,
                    18, 6,
                ];

        map.setPaintProperty(layer.id, "line-width", width);
    }

    map.setPaintProperty(layer.id, "line-color", color);
    map.setPaintProperty(layer.id, "line-opacity", opacity);
}

function styleLabels(map, layer, colors) {
    if (layer.layout?.["icon-image"] !== undefined) {
        map.setPaintProperty(layer.id, "icon-opacity", 0);
    }

    if (layer.layout?.["text-field"] === undefined) {
        return;
    }

    const source = layer["source-layer"];

    const color = ["water_name", "waterway"].includes(source)
        ? colors.waterLabel
        : source === "place"
            ? colors.text
            : colors.mutedText;

    map.setPaintProperty(layer.id, "text-color", color);
    map.setPaintProperty(layer.id, "text-halo-color", colors.halo);
    map.setPaintProperty(layer.id, "text-halo-width", 1);
    map.setPaintProperty(layer.id, "text-opacity", 0.95);
}

function addRelief(map, colors) {
    map.addSource(TERRAIN_SOURCE, {
        type: "raster-dem",
        tiles: [
            "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
        ],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 12,
        attribution:
            '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener noreferrer">Mapzen terrain / data sources</a>',
    });

    // Water, buildings and roads stay above the relief.
    const before = map.getStyle().layers.find(
        (layer) =>
            layer["source-layer"] === "water" ||
            layer["source-layer"] === "building" ||
            layer.type === "line" ||
            layer.type === "symbol",
    )?.id;

    map.addLayer(
        {
            id: "parkpoint-hillshade",
            type: "hillshade",
            source: TERRAIN_SOURCE,
            paint: {
                "hillshade-illumination-direction": 315,
                "hillshade-illumination-anchor": "map",
                "hillshade-exaggeration": 0.2,
                "hillshade-shadow-color": colors.hillShadow,
                "hillshade-highlight-color": colors.hillLight,
                "hillshade-accent-color": colors.hillAccent,
            },
        },
        before,
    );
}

function addParkingLabels(map, colors) {
    map.addLayer({
        id: "parking-labels",
        type: "symbol",
        source: VECTOR_SOURCE,
        "source-layer": "poi",
        minzoom: PARKING_MIN_ZOOM,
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
            "text-color": colors.text,
            "text-opacity": 0.95,
            "text-halo-color": colors.urban,
            "text-halo-width": 1.5,
        },
    });
}

export function configureBasemap(map, container) {
    if (!map.getSource(VECTOR_SOURCE)) {
        throw new Error("Missing OpenMapTiles vector source");
    }

    if (map.getLayer("parking-labels")) {
        return;
    }

    const colors = getMapColors(container);

    for (const layer of map.getStyle().layers) {
        const source = layer["source-layer"];

        const surface =
            layer.type === "fill" &&
            ["landuse", "landcover", "park"].includes(source);

        if (
            surface ||
            ["poi", "aerodrome_label", "mountain_peak"].includes(source) ||
            /shield/.test(layer.id)
        ) {
            map.removeLayer(layer.id);
            continue;
        }

        if (
            ["raster", "fill-extrusion"].includes(layer.type) ||
            (
                layer.type === "line" &&
                /casing|subtle/.test(layer.id)
            )
        ) {
            map.setLayoutProperty(layer.id, "visibility", "none");
            continue;
        }

        if (
            layer.type === "line" &&
            source === "transportation" &&
            ["highway_minor", "highway_path"].includes(layer.id)
        ) {
            map.setLayerZoomRange(
                layer.id,
                0,
                layer.maxzoom ?? 24,
            );
        }

        if (["building", "housenumber"].includes(source)) {
            const min = Math.max(
                BUILDING_MIN_ZOOM,
                layer.minzoom ?? 0,
            );

            const max = layer.maxzoom ?? 24;

            if (min >= max) {
                map.setLayoutProperty(layer.id, "visibility", "none");
                continue;
            }

            map.setLayerZoomRange(layer.id, min, max);
        }

        if (layer.type === "background") {
            map.setPaintProperty(
                layer.id,
                "background-color",
                colors.meadow,
            );
        } else if (layer.type === "fill") {
            styleFill(map, layer, colors);
        } else if (layer.type === "line") {
            styleLine(map, layer, colors);
        } else if (layer.type === "symbol") {
            styleLabels(map, layer, colors);
        }
    }

    addSettlementSource(map);
    addSurfaceSource(map);
    addSurfaceLayers(map, colors);
    addRelief(map, colors);
    addParkingLabels(map, colors);
}

*/

// LIGHT MODE — aktívna svetlá verzia

import "./mapTheme.css";

export const MAP_CENTER = [21.2611, 48.7164];

export const MAP_STYLE_URL =
    "https://tiles.openfreemap.org/styles/positron";

export const TERRAIN_SOURCE = "parkpoint-elevation";

// Jemné cesty sa zobrazia vždy, keď ich obsahujú mapové dáta.
const SMALL_ROADS_MIN_ZOOM = 0;

const BUILDING_MIN_ZOOM = 15;
const PARKING_MIN_ZOOM = 16;

const VECTOR_SOURCE = "openmaptiles";

const SMALL_ROAD_LAYERS = new Set([
    "highway_minor",
    "highway_path",
]);

const SURFACE_SOURCE = "parkpoint-surfaces";
const SURFACE_DATA_ZOOM = 13;

const SETTLEMENT_SOURCE = "parkpoint-settlements";
const SETTLEMENT_DATA_ZOOM = 6;

export function getMapColors(container) {
    const styles = getComputedStyle(container);

    const token = (name) =>
        styles.getPropertyValue(`--color-${name}`).trim();

    return {
        ground: token("map-ground"),
        urban: token("map-urban"),
        forest: token("map-forest"),
        park: token("map-park"),
        meadow: token("map-meadow"),
        farmland: token("map-farmland"),
        rock: token("map-rock"),
        sand: token("map-sand"),
        ice: token("map-ice"),
        paved: token("map-paved"),

        water: token("map-water"),
        waterLabel: token("map-water-label"),

        road: token("map-road"),
        roadEdge: token("map-road-edge"),
        majorRoad: token("map-major-road"),
        majorRoadEdge: token("map-major-road-edge"),
        path: token("map-path"),

        building: token("map-building"),
        buildingEdge: token("map-building-edge"),

        text: token("map-text"),
        mutedText: token("map-muted-text"),
        halo: token("map-label-halo"),

        hillShadow: token("map-hill-shadow"),
        hillLight: token("map-hill-light"),
        hillAccent: token("map-hill-accent"),

        spotFill: token("map-spot-fill"),
        spotStroke: token("map-spot-stroke"),
    };
}

function addSettlementSource(map) {
    if (map.getSource(SETTLEMENT_SOURCE)) {
        return;
    }

    // Low-zoom residential polygons provide a continuous city footprint.
    // These are built-up areas, not administrative district boundaries.
    map.addSource(SETTLEMENT_SOURCE, {
        ...map.getStyle().sources[VECTOR_SOURCE],
        maxzoom: SETTLEMENT_DATA_ZOOM,
    });
}

function addSurfaceSource(map) {
    if (map.getSource(SURFACE_SOURCE)) {
        return;
    }

    const source = map.getStyle().sources[VECTOR_SOURCE];

    // Reuse the same surface geometry above this zoom.
    // Roads, buildings and parking labels retain their full detail.
    map.addSource(SURFACE_SOURCE, {
        ...source,
        maxzoom: SURFACE_DATA_ZOOM,
    });
}

function addSurfaceLayers(map, colors) {
    const before = map.getStyle().layers.find(
        (layer) => layer.type !== "background",
    )?.id;

    map.addLayer(
        {
            id: "parkpoint-settlement-base",
            type: "fill",
            source: SETTLEMENT_SOURCE,
            "source-layer": "landuse",
            filter: ["==", ["get", "class"], "residential"],
            paint: {
                "fill-color": colors.urban,
                "fill-opacity": 1,
            },
        },
        before,
    );

    map.addLayer(
        {
            id: "parkpoint-landuse",
            type: "fill",
            source: SURFACE_SOURCE,
            "source-layer": "landuse",

            // Broad settlement districts can contain fields and forests.
            filter: [
                "in",
                ["get", "class"],
                [
                    "literal",
                    [
                        "residential",
                        "commercial",
                        "industrial",
                        "retail",
                        "garages",
                        "railway",
                        "bus_station",
                        "school",
                        "university",
                        "kindergarten",
                        "college",
                        "library",
                        "hospital",
                        "quarry",
                    ],
                ],
            ],

            paint: {
                "fill-color": [
                    "match",
                    ["get", "class"],
                    "quarry",
                    colors.rock,
                    colors.urban,
                ],
                "fill-opacity": 1,
            },
        },
        before,
    );

    // Colour physical vegetation, never an entire protected-area boundary.
    map.addLayer(
        {
            id: "parkpoint-landcover",
            type: "fill",
            source: SURFACE_SOURCE,
            "source-layer": "landcover",
            filter: [
                "in",
                ["get", "class"],
                [
                    "literal",
                    [
                        "wood",
                        "grass",
                        "wetland",
                        "farmland",
                        "rock",
                        "sand",
                        "ice",
                    ],
                ],
            ],
            paint: {
                "fill-color": [
                    "match",
                    ["get", "class"],

                    "wood",
                    colors.forest,

                    "grass",
                    colors.meadow,

                    "wetland",
                    colors.park,

                    "farmland",
                    colors.farmland,

                    "rock",
                    colors.rock,

                    "sand",
                    colors.sand,

                    "ice",
                    colors.ice,

                    colors.meadow,
                ],
                "fill-opacity": 1,
            },
        },
        before,
    );

    const roadAnchor = map.getStyle().layers.find(
        (layer) =>
            layer.type === "line" ||
            layer.type === "symbol" ||
            layer["source-layer"] === "building",
    )?.id;

    map.addLayer(
        {
            id: "parkpoint-paved-areas",
            type: "fill",
            source: SURFACE_SOURCE,
            "source-layer": "transportation",
            minzoom: 12,
            filter: [
                "all",
                ["==", ["geometry-type"], "Polygon"],
                ["!=", ["get", "brunnel"], "tunnel"],
                [
                    "any",
                    [
                        "in",
                        ["get", "class"],
                        ["literal", ["path", "pedestrian"]],
                    ],
                    ["==", ["get", "subclass"], "pedestrian"],
                ],
            ],
            paint: {
                "fill-color": colors.paved,
                "fill-opacity": 1,
            },
        },
        roadAnchor,
    );
}

function styleFill(map, layer, colors) {
    const source = layer["source-layer"];

    const color = source === "water"
        ? colors.water
        : source === "building"
            ? colors.building
            : colors.paved;

    map.setPaintProperty(layer.id, "fill-color", color);
    map.setPaintProperty(layer.id, "fill-opacity", 1);

    if (
        source === "building" ||
        layer.paint?.["fill-outline-color"] !== undefined
    ) {
        map.setPaintProperty(
            layer.id,
            "fill-outline-color",
            source === "building" ? colors.buildingEdge : color,
        );
    }
}

function addRoadOutline(map, layer, colors, width, major) {
    const currentLayer = map.getStyle().layers.find(
        (item) => item.id === layer.id,
    );

    const outlineWidth = width.map((value, index) =>
        index >= 4 && index % 2 === 0 ? value + 0.9 : value,
    );

    map.addLayer(
        {
            ...currentLayer,
            id: `parkpoint-outline-${layer.id}`,
            layout: {
                ...currentLayer.layout,
                "line-cap": "round",
                "line-join": "round",
            },
            paint: {
                ...currentLayer.paint,
                "line-color": major
                    ? colors.majorRoadEdge
                    : colors.roadEdge,
                "line-width": outlineWidth,
                "line-opacity": 1,
            },
        },
        layer.id,
    );
}

function styleLine(map, layer, colors) {
    const source = layer["source-layer"];

    let color = colors.path;
    let opacity = 0.6;

    if (source === "waterway") {
        color = colors.water;
        opacity = 1;
    } else if (source === "boundary") {
        opacity = 0.25;
    } else if (["transportation", "aeroway"].includes(source)) {
        const major = /motorway|major|trunk/.test(layer.id);
        const path = /path|railway/.test(layer.id);

        color = major
            ? colors.majorRoad
            : path
                ? colors.path
                : colors.road;

        opacity = path ? 0.8 : 1;

        const width = major
            ? [
                "interpolate",
                ["linear"],
                ["zoom"],
                8, 0.7,
                12, 1.5,
                15, 3.8,
                18, 11,
            ]
            : path
                ? [
                    "interpolate",
                    ["linear"],
                    ["zoom"],
                    12, 0.35,
                    15, 0.75,
                    18, 1.7,
                ]
                : [
                    "interpolate",
                    ["linear"],
                    ["zoom"],
                    8, 0.25,
                    12, 0.6,
                    14, 1.2,
                    15, 2,
                    16, 3,
                    18, 7,
                ];

        map.setPaintProperty(layer.id, "line-width", width);

        const outlinedRoad =
            source === "transportation" &&
            (major || layer.id === "highway_minor");

        if (outlinedRoad) {
            map.setLayoutProperty(layer.id, "line-cap", "round");
            map.setLayoutProperty(layer.id, "line-join", "round");

            addRoadOutline(
                map,
                layer,
                colors,
                width,
                major,
            );
        }
    }

    map.setPaintProperty(layer.id, "line-color", color);
    map.setPaintProperty(layer.id, "line-opacity", opacity);
}

function styleLabels(map, layer, colors) {
    if (layer.layout?.["icon-image"] !== undefined) {
        map.setPaintProperty(layer.id, "icon-opacity", 0);
    }

    if (layer.layout?.["text-field"] === undefined) {
        return;
    }

    const source = layer["source-layer"];

    const color = ["water_name", "waterway"].includes(source)
        ? colors.waterLabel
        : source === "place"
            ? colors.text
            : colors.mutedText;

    map.setPaintProperty(layer.id, "text-color", color);
    map.setPaintProperty(layer.id, "text-halo-color", colors.halo);
    map.setPaintProperty(layer.id, "text-halo-width", 1);
    map.setPaintProperty(layer.id, "text-opacity", 0.95);
}

function addRelief(map, colors) {
    map.addSource(TERRAIN_SOURCE, {
        type: "raster-dem",
        tiles: [
            "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
        ],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 12,
        attribution:
            '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener noreferrer">Mapzen terrain / data sources</a>',
    });

    // Water, buildings and roads stay above the relief.
    const before = map.getStyle().layers.find(
        (layer) =>
            layer["source-layer"] === "water" ||
            layer["source-layer"] === "building" ||
            layer.type === "line" ||
            layer.type === "symbol",
    )?.id;

    map.addLayer(
        {
            id: "parkpoint-hillshade",
            type: "hillshade",
            source: TERRAIN_SOURCE,
            paint: {
                "hillshade-illumination-direction": 315,
                "hillshade-illumination-anchor": "map",
                "hillshade-exaggeration": 0.12,
                "hillshade-shadow-color": colors.hillShadow,
                "hillshade-highlight-color": colors.hillLight,
                "hillshade-accent-color": colors.hillAccent,
            },
        },
        before,
    );
}

function addParkingLabels(map, colors) {
    map.addLayer({
        id: "parking-labels",
        type: "symbol",
        source: VECTOR_SOURCE,
        "source-layer": "poi",
        minzoom: PARKING_MIN_ZOOM,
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
            "text-color": colors.text,
            "text-opacity": 0.95,
            "text-halo-color": colors.urban,
            "text-halo-width": 1.5,
        },
    });
}

export function configureBasemap(map, container) {
    if (!map.getSource(VECTOR_SOURCE)) {
        throw new Error("Missing OpenMapTiles vector source");
    }

    if (map.getLayer("parking-labels")) {
        return;
    }

    const colors = getMapColors(container);

    for (const layer of map.getStyle().layers) {
        const source = layer["source-layer"];

        const surface =
            layer.type === "fill" &&
            ["landuse", "landcover", "park"].includes(source);

        if (
            surface ||
            ["poi", "aerodrome_label", "mountain_peak"].includes(source) ||
            /shield/.test(layer.id)
        ) {
            map.removeLayer(layer.id);
            continue;
        }

        if (
            ["raster", "fill-extrusion"].includes(layer.type) ||
            (
                layer.type === "line" &&
                /casing|subtle/.test(layer.id)
            )
        ) {
            map.setLayoutProperty(layer.id, "visibility", "none");
            continue;
        }

        if (
            layer.type === "line" &&
            source === "transportation" &&
            SMALL_ROAD_LAYERS.has(layer.id)
        ) {
            map.setLayerZoomRange(
                layer.id,
                SMALL_ROADS_MIN_ZOOM,
                layer.maxzoom ?? 24,
            );
        }

        if (["building", "housenumber"].includes(source)) {
            const min = Math.max(
                BUILDING_MIN_ZOOM,
                layer.minzoom ?? 0,
            );

            const max = layer.maxzoom ?? 24;

            if (min >= max) {
                map.setLayoutProperty(layer.id, "visibility", "none");
                continue;
            }

            map.setLayerZoomRange(layer.id, min, max);
        }

        if (layer.type === "background") {
            map.setPaintProperty(
                layer.id,
                "background-color",
                colors.meadow,
            );
        } else if (layer.type === "fill") {
            styleFill(map, layer, colors);
        } else if (layer.type === "line") {
            styleLine(map, layer, colors);
        } else if (layer.type === "symbol") {
            styleLabels(map, layer, colors);
        }
    }

    addSettlementSource(map);
    addSurfaceSource(map);
    addSurfaceLayers(map, colors);
    addRelief(map, colors);
    addParkingLabels(map, colors);
}