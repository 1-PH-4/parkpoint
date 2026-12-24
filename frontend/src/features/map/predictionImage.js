// Turns the grid of a prediction into one picture for the map, with colours that flow into each other.
// Every cell is one pixel; the browser then smooths the picture while it enlarges it.
const DOUBLINGS = 3; // enlarged 8 times. Doubling step by step rounds the corners, one big step would leave squares.
// Zoomed out, cells join into bigger blocks, so the picture stays small and a town is still a blob one can see.
const MAX_PIXELS = 200; // on the longer side, before enlarging
const MARGIN = 2; // empty cells around the grid, so the edge fades out too
// The colours reach pure green and pure red this far from the middle: at 28 % and at 72 % taken. An average of a whole
// neighbourhood is almost never near 0 or 100 %, so without this nothing on the map would ever be really red.
const FULL_COLOR = 0.22;

function newCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
}

// Any CSS colour -> [red, green, blue, alpha], 0 to 255.
function readColor(color) {
    const context = newCanvas(1, 1).getContext("2d");
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data];
}

const mix = (from, to, share) => from.map((value, i) => value + (to[i] - value) * share);

export const isInArea = ({ position: [longitude, latitude] }, [west, south, east, north]) =>
    longitude >= west && longitude <= east && latitude >= south && latitude <= north;

// Joins the cells into blocks of `step` × `step`. A block takes the average of its cells, those with more data count more.
function joinCells(cells, cellWidth, cellHeight, step) {
    const blocks = new Map();

    for (const { position, taken, confidence } of cells) {
        const column = Math.floor(Math.round(position[0] / cellWidth) / step);
        const row = Math.floor(Math.round(position[1] / cellHeight) / step);
        const key = `${column},${row}`;
        const block = blocks.get(key) ?? { column, row, weight: 0, sum: 0, confidence: 0 };
        const weight = confidence || 0.001;

        block.weight += weight;
        block.sum += weight * taken;
        block.confidence = Math.max(block.confidence, confidence);
        blocks.set(key, block);
    }

    return [...blocks.values()];
}

// `colors` are the three design tokens: easy, mid (half taken) and hard. Only the cells in `area` ([west, south, east, north])
// are drawn: the prediction covers the whole country, and one picture of it would be blurred and shifted. Null without cells.
export function predictionImage({ cells, cell_size: [cellWidth, cellHeight] }, colors, area) {
    const longerSide = Math.max((area[2] - area[0]) / cellWidth, (area[3] - area[1]) / cellHeight);
    const step = Math.max(1, Math.ceil(longerSide / MAX_PIXELS));
    const blocks = joinCells(cells.filter((cell) => isInArea(cell, area)), cellWidth, cellHeight, step);

    if (!blocks.length) return null;

    const [easy, mid, hard] = colors.map(readColor);
    const columns = blocks.map((block) => block.column);
    const rows = blocks.map((block) => block.row);

    const left = columns.reduce((a, b) => Math.min(a, b)) - MARGIN;
    const right = columns.reduce((a, b) => Math.max(a, b)) + MARGIN;
    const bottom = rows.reduce((a, b) => Math.min(a, b)) - MARGIN;
    const top = rows.reduce((a, b) => Math.max(a, b)) + MARGIN;

    const small = newCanvas(right - left + 1, top - bottom + 1);
    const context = small.getContext("2d");
    const pixels = context.createImageData(small.width, small.height);

    blocks.forEach(({ column, row, sum, weight, confidence }) => {
        const taken = sum / weight;
        const distance = Math.min(1, Math.abs(taken - 0.5) / FULL_COLOR);
        const [red, green, blue, alpha] = mix(mid, taken < 0.5 ? easy : hard, distance);

        pixels.data.set(
            [red, green, blue, alpha * confidence],
            ((top - row) * small.width + column - left) * 4,
        );
    });
    context.putImageData(pixels, 0, 0);

    let picture = small;

    for (let i = 0; i < DOUBLINGS; i++) {
        const larger = newCanvas(picture.width * 2, picture.height * 2);

        larger.getContext("2d").drawImage(picture, 0, 0, larger.width, larger.height);
        picture = larger;
    }

    // A cell is centred on its position, so a block starts half a cell before its first one.
    const edge = (block, size) => (block * step - 0.5) * size;
    const west = edge(left, cellWidth);
    const east = edge(right + 1, cellWidth);
    const south = edge(bottom, cellHeight);
    const north = edge(top + 1, cellHeight);

    return {
        url: picture.toDataURL(),
        coordinates: [[west, north], [east, north], [east, south], [west, south]],
    };
}
