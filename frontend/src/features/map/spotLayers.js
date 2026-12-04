import { Popup } from "maplibre-gl";
import { strings } from "../../lib/strings";
import { formatPrice } from "../../lib/formatPrice";
import { getMapColors } from "./mapStyle";

const SOURCE = "parkpoint-spots";
const FILL = "parkpoint-spots-fill";
const OUTLINE = "parkpoint-spots-outline";

const RADIUS_METERS = 75;
const EARTH_RADIUS_METERS = 6371008.8;
const SEGMENTS = 64;

function circleCoordinates([longitude, latitude]) {
    const lat = latitude * Math.PI / 180;
    const lon = longitude * Math.PI / 180;
    const distance = RADIUS_METERS / EARTH_RADIUS_METERS;
    const coordinates = [];

    for (let index = 0; index < SEGMENTS; index += 1) {
        const bearing = index / SEGMENTS * Math.PI * 2;

        const targetLat = Math.asin(
            Math.sin(lat) * Math.cos(distance) +
            Math.cos(lat) * Math.sin(distance) * Math.cos(bearing),
        );

        const targetLon = lon + Math.atan2(
            Math.sin(bearing) * Math.sin(distance) * Math.cos(lat),
            Math.cos(distance) - Math.sin(lat) * Math.sin(targetLat),
        );

        coordinates.push([
            targetLon * 180 / Math.PI,
            targetLat * 180 / Math.PI,
        ]);
    }

    coordinates.push([...coordinates[0]]);
    return coordinates;
}

export function attachSpotLayers(map, spots, container) {
    const colors = getMapColors(container);
    let popup = null;

    map.addSource(SOURCE, {
        type: "geojson",
        data: {
            type: "FeatureCollection",
            features: spots.map((spot) => ({
                type: "Feature",
                properties: {
                    name: spot.name,
                    price: spot.price,
                },
                geometry: {
                    type: "Polygon",
                    coordinates: [circleCoordinates(spot.position)],
                },
            })),
        },
    });

    map.addLayer({
        id: FILL,
        type: "fill",
        source: SOURCE,
        paint: { "fill-color": colors.spotFill },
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

    const showSpot = (event) => {
        const feature = event.features?.[0];
        if (!feature) return;

        popup?.remove();

        const content = document.createElement("div");
        content.className = "font-sans text-body-sm text-ink";

        const title = document.createElement("strong");
        title.textContent = feature.properties.name;

        const price = document.createElement("p");
        price.className = "text-num-sm";
        price.textContent =
            `${formatPrice(Number(feature.properties.price))} ${strings.common.perHour}`;

        content.append(title, price);

        popup = new Popup({ closeButton: false })
            .setLngLat(event.lngLat)
            .setDOMContent(content)
            .addTo(map);
    };

    const enter = () => {
        map.getCanvas().classList.add("cursor-pointer");
    };

    const leave = () => {
        map.getCanvas().classList.remove("cursor-pointer");
    };

    map.on("click", FILL, showSpot);
    map.on("mouseenter", FILL, enter);
    map.on("mouseleave", FILL, leave);

    return () => {
        popup?.remove();
        map.off("click", FILL, showSpot);
        map.off("mouseenter", FILL, enter);
        map.off("mouseleave", FILL, leave);
        leave();

        if (map.getLayer(OUTLINE)) map.removeLayer(OUTLINE);
        if (map.getLayer(FILL)) map.removeLayer(FILL);
        if (map.getSource(SOURCE)) map.removeSource(SOURCE);
    };
}