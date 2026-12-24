import { strings } from "../../lib/strings";

const rows = [
    ["bg-pred-easy", strings.map.predictionEasy],
    ["bg-pred-mid", strings.map.predictionMid],
    ["bg-pred-hard", strings.map.predictionHard],
];

// The heading says whose spots the colours are about: the model knows nothing about parking on the street.
// `mock`: the numbers come from made-up data, and people must be able to see that.
export default function PredictionLegend({ mock }) {
    return (
        <div className="pointer-events-auto flex flex-col gap-2 rounded-lg border border-border bg-surface p-3 text-caption text-ink shadow-map">
            <p>{strings.map.predictionLegend}</p>
            <ul className="flex flex-col gap-2">
                {rows.map(([color, label]) => (
                    <li key={label} className="flex items-center gap-2">
                        <span aria-hidden="true" className={"size-4 rounded-xs " + color} />
                        {label}
                    </li>
                ))}
            </ul>
            {mock && <p className="text-ink-muted">{strings.map.predictionMock}</p>}
        </div>
    );
}
