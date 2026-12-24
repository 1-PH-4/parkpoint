import { strings } from "../../lib/strings";

const rows = [
    ["bg-pred-easy", strings.map.predictionEasy],
    ["bg-pred-mid", strings.map.predictionMid],
    ["bg-pred-hard", strings.map.predictionHard],
];

export default function PredictionLegend() {
    return (
        <ul className="pointer-events-auto flex flex-col gap-2 rounded-lg border border-border bg-surface p-3 text-caption text-ink shadow-map">
            {rows.map(([color, label]) => (
                <li key={label} className="flex items-center gap-2">
                    <span aria-hidden="true" className={"size-4 rounded-xs " + color} />
                    {label}
                </li>
            ))}
        </ul>
    );
}
