export function isPosition(value) {
    return Array.isArray(value) &&
        value.length === 2 &&
        Number.isFinite(value[0]) &&
        Number.isFinite(value[1]) &&
        Math.abs(value[0]) <= 180 &&
        Math.abs(value[1]) <= 90;
}

export function createSpotRing([longitude, latitude]) {
    const radians = Math.PI / 180;
    const lat = latitude * radians;
    const lon = longitude * radians;
    const distance = 75 / 6371008.8;
    const coordinates = [];

    for (let index = 0; index < 64; index += 1) {
        const bearing = index / 64 * Math.PI * 2;

        const targetLat = Math.asin(
            Math.sin(lat) * Math.cos(distance) +
            Math.cos(lat) * Math.sin(distance) * Math.cos(bearing),
        );

        const targetLon = lon + Math.atan2(
            Math.sin(bearing) * Math.sin(distance) * Math.cos(lat),
            Math.cos(distance) - Math.sin(lat) * Math.sin(targetLat),
        );

        coordinates.push([
            targetLon / radians,
            targetLat / radians,
        ]);
    }

    coordinates.push([...coordinates[0]]);

    return coordinates;
}