// Turns the grid of a prediction into one picture for the map, with colours that flow into each other.
// Every cell is one pixel; the browser then smooths the picture while it enlarges it.
const ENLARGE = 8;
const MARGIN = 1; // an empty cell around the grid, so the edge fades out too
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

// `colors` are the three design tokens: easy, mid (half taken) and hard.
export function predictionImage({ cells, cell_size: [cellWidth, cellHeight] }, colors) {
    const [easy, mid, hard] = colors.map(readColor);
    const columns = cells.map((cell) => Math.round(cell.position[0] / cellWidth));
    const rows = cells.map((cell) => Math.round(cell.position[1] / cellHeight));

    const left = columns.reduce((a, b) => Math.min(a, b)) - MARGIN;
    const right = columns.reduce((a, b) => Math.max(a, b)) + MARGIN;
    const bottom = rows.reduce((a, b) => Math.min(a, b)) - MARGIN;
    const top = rows.reduce((a, b) => Math.max(a, b)) + MARGIN;

    const small = newCanvas(right - left + 1, top - bottom + 1);
    const context = small.getContext("2d");
    const pixels = context.createImageData(small.width, small.height);

    cells.forEach(({ taken, confidence }, i) => {
        const distance = Math.min(1, Math.abs(taken - 0.5) / FULL_COLOR);
        const [red, green, blue, alpha] = mix(mid, taken < 0.5 ? easy : hard, distance);

        pixels.data.set(
            [red, green, blue, alpha * confidence],
            ((top - rows[i]) * small.width + columns[i] - left) * 4,
        );
    });
    context.putImageData(pixels, 0, 0);

    const large = newCanvas(small.width * ENLARGE, small.height * ENLARGE);
    const smooth = large.getContext("2d");
    smooth.imageSmoothingQuality = "high";
    smooth.drawImage(small, 0, 0, large.width, large.height);

    // A cell is centred on its position, so the picture reaches half a cell further.
    const west = (left - 0.5) * cellWidth;
    const east = (right + 0.5) * cellWidth;
    const south = (bottom - 0.5) * cellHeight;
    const north = (top + 0.5) * cellHeight;

    return {
        url: large.toDataURL(),
        coordinates: [[west, north], [east, north], [east, south], [west, south]],
    };
}
