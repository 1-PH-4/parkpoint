import { getMapColors } from "./mapStyle";
import { createSpotRing, isPosition } from "./mapPosition";

const SOURCE = "parkpoint-spots";
const FILL = "parkpoint-spots-fill";
const OUTLINE = "parkpoint-spots-outline";

export function attachSpotLayers(
    map,
    spots,
    container,
    onSpotClick,
) {
    const colors = getMapColors(container);

    const validSpots = (Array.isArray(spots) ? spots : []).filter(
        (spot) => (
            spot &&
            (
                typeof spot.id === "string" ||
                (
                    typeof spot.id === "number" &&
                    Number.isFinite(spot.id)
                )
            ) &&
            isPosition(spot.position)
        ),
    );

    map.addSource(SOURCE, {
        type: "geojson",
        data: {
            type: "FeatureCollection",
            features: validSpots.map((spot, index) => ({
                type: "Feature",
                properties: {
                    spotIndex: index,
                },
                geometry: {
                    type: "Polygon",
                    coordinates: [createSpotRing(spot.position)],
                },
            })),
        },
    });

    map.addLayer({
        id: FILL,
        type: "fill",
        source: SOURCE,
        paint: {
            "fill-color": colors.spotFill,
        },
    });

    map.addLayer({
        id: OUTLINE,
        type: "line",
        source: SOURCE,
        paint: {
            "line-color": colors.spotStroke,
            "line-width": 1,
        },
    });

    const handleClick = (event) => {
        if (typeof onSpotClick !== "function") return;

        const index = event.features?.[0]?.properties?.spotIndex;

        if (!Number.isInteger(index)) return;

        const spot = validSpots[index];

        if (spot) {
            onSpotClick(spot.id);
        }
    };

    const handleEnter = () => {
        if (typeof onSpotClick === "function") {
            map.getCanvas().classList.add("cursor-pointer");
        }
    };

    const handleLeave = () => {
        map.getCanvas().classList.remove("cursor-pointer");
    };

    map.on("click", FILL, handleClick);
    map.on("mouseenter", FILL, handleEnter);
    map.on("mouseleave", FILL, handleLeave);

    return () => {
        map.off("click", FILL, handleClick);
        map.off("mouseenter", FILL, handleEnter);
        map.off("mouseleave", FILL, handleLeave);

        handleLeave();

        if (map.getLayer(OUTLINE)) {
            map.removeLayer(OUTLINE);
        }

        if (map.getLayer(FILL)) {
            map.removeLayer(FILL);
        }

        if (map.getSource(SOURCE)) {
            map.removeSource(SOURCE);
        }
    };
}