import { weekday } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { monotonePath } from "./monotonePath";

// Plain inline SVG, no chart library. The drawing is 200 x 46 and stretches to the card; strokes keep their pixel width
// (non-scaling-stroke). The seven points sit on the seven grid lines, edge to edge, and the weekday letters sit under them.
// The end dot is an HTML element, so stretching never makes it an oval.
const WIDTH=200
const HEIGHT=46
const TOP=10      // the highest day is this far from the top
const BOTTOM=36   // the lowest day is this far from the top (the mockup scales between the lowest and the highest day)

export default function IncomeChart({days}){
    const amounts=days.map((d)=>d.amount)
    const min=Math.min(...amounts)
    const span=(Math.max(...amounts)-min)||1   // all days equal: a flat line, not a division by zero
    const step=WIDTH/(days.length-1)
    const points=days.map((d,i)=>[+(i*step).toFixed(1),+(BOTTOM-((d.amount-min)/span)*(BOTTOM-TOP)).toFixed(1)])
    const line=monotonePath(points)
    const lastY=points.at(-1)[1]

    return(
        <div>
            <div className="relative px-1.5">
                <svg role="img" aria-label={strings.owner.incomeChartLabel} viewBox={"0 0 "+WIDTH+" "+HEIGHT} preserveAspectRatio="none" className="block h-11.5 w-full overflow-visible text-accent">
                    <defs>
                        {/* The fill fades out downwards; currentColor is the accent of the svg, so no colour is written here. */}
                        <linearGradient id="income-fill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor="currentColor" stopOpacity="0.55"/>
                            <stop offset="0.65" stopColor="currentColor" stopOpacity="0.22"/>
                            <stop offset="1" stopColor="currentColor" stopOpacity="0.04"/>
                        </linearGradient>
                    </defs>
                    {points.map(([x],i)=>(
                        <line key={days[i].date} x1={x} y1="0" x2={x} y2={HEIGHT} vectorEffect="non-scaling-stroke" className="stroke-border"/>
                    ))}
                    <path d={line+" L"+WIDTH+","+HEIGHT+" L0,"+HEIGHT+" Z"} fill="url(#income-fill)"/>
                    <path d={line} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-accent"/>
                </svg>
                {/* The one inline style: the dot's place comes from the data. It sits on the last grid line, inside the padding. */}
                <span
                    aria-hidden="true"
                    style={{top:(lastY/HEIGHT*100)+"%"}}
                    className="absolute right-1.5 size-2.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-accent outline-3 outline-surface"
                />
            </div>
            <div aria-hidden="true" className="mt-1.5 flex justify-between">
                {days.map((d,i)=>(
                    <span key={d.date} className={"w-5 text-center text-micro "+(i===days.length-1?"font-extrabold text-ink":"font-semibold text-ink-soft")}>
                        {strings.dates.chartDays[weekday(d.date)]}
                    </span>
                ))}
            </div>
        </div>
    )
}
