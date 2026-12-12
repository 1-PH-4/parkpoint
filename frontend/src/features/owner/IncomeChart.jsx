import { weekday } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { monotonePath } from "./monotonePath";

// Plain inline SVG, no chart library (design.md, Income card). The drawing is 190 x 56 and stretches to the card;
// strokes keep their pixel width (non-scaling-stroke). The end dot is an HTML element, so stretching never makes it an oval.
const WIDTH=190
const HEIGHT=56
const TOP=7   // the highest day reaches this far from the top

export default function IncomeChart({days}){
    const max=Math.max(...days.map((d)=>d.amount))
    const column=WIDTH/days.length
    const points=days.map((d,i)=>[+((i+0.5)*column).toFixed(1),+(HEIGHT-(d.amount/max)*(HEIGHT-TOP)).toFixed(1)])
    const line=monotonePath(points)
    const [lastX,lastY]=points.at(-1)

    return(
        <div className="min-w-0 flex-1">
            <div className="relative">
                <svg aria-hidden="true" viewBox={"0 0 "+WIDTH+" "+HEIGHT} preserveAspectRatio="none" className="block h-14 w-full">
                    {days.slice(1).map((d,i)=>(
                        <line key={d.date} x1={(i+1)*column} y1="0" x2={(i+1)*column} y2={HEIGHT} vectorEffect="non-scaling-stroke" className="stroke-border"/>
                    ))}
                    <path d={line+" L"+lastX+","+HEIGHT+" L"+points[0][0]+","+HEIGHT+" Z"} className="fill-accent/16"/>
                    <line x1="0" y1={HEIGHT} x2={WIDTH} y2={HEIGHT} vectorEffect="non-scaling-stroke" className="stroke-border"/>
                    <path d={line} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-accent"/>
                </svg>
                {/* The one inline style: the dot's place comes from the data. */}
                <span
                    aria-hidden="true"
                    style={{left:(lastX/WIDTH*100)+"%",top:(lastY/HEIGHT*100)+"%"}}
                    className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-accent"
                />
            </div>
            <div className="mt-0.5 flex">
                {days.map((d,i)=>(
                    <span key={d.date} className={"flex-1 text-center text-caption "+(i===days.length-1?"font-bold text-ink":"font-medium text-ink-muted")}>
                        {strings.dates.chartDays[weekday(d.date)]}
                    </span>
                ))}
            </div>
        </div>
    )
}
