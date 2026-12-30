import { useRef, useState } from "react";

import useOwnTouchMove from "../../hooks/useOwnTouchMove";
import { weekday } from "../../lib/formatDate";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { monotonePath } from "./monotonePath";

// Plain inline SVG, no chart library. The drawing is 200 x 46 and stretches to the card; strokes keep their pixel width
// (non-scaling-stroke). The seven points sit on the seven grid lines, edge to edge, and the weekday letters sit under them.
// The dot is an HTML element, so stretching never makes it an oval. It rests on today; while a finger (or the mouse button) is
// down it jumps to the nearest day and shows that day's amount, and the arrow keys do the same.
// The dot and the label slide between days instead of jumping (not with reduced motion).
const glide="motion-safe:transition-all motion-safe:duration-150 motion-safe:ease-out"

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
    const last=days.length-1
    const chartRef=useRef(null)
    const plotRef=useRef(null)
    useOwnTouchMove(chartRef,"x")
    const [picked,setPicked]=useState(null) // index of the day being looked at, or null = rest on today
    const shown=picked??last
    const left=shown/last*100 // where the shown day is, in % of the plot width
    const top=points[shown][1]/HEIGHT*100
    const amountText=formatAmount(amounts[shown])+" €"

    const clamp=(i)=>Math.min(last,Math.max(0,i))
    const pick=(event)=>{
        const box=plotRef.current.getBoundingClientRect()
        setPicked(clamp(Math.round((event.clientX-box.left)/box.width*last)))
    }
    const startPick=(event)=>{
        event.currentTarget.setPointerCapture(event.pointerId) // keep following a finger that leaves the chart
        pick(event)
    }
    const release=()=>setPicked(null)
    const onKeyDown=(event)=>{
        const move={ArrowLeft:-1,ArrowRight:1}[event.key]
        if(!move) return
        event.preventDefault()
        setPicked(clamp(shown+move))
    }

    return(
        // touch-pan-y: the browser still scrolls the page on a vertical swipe (it then cancels our pointer), sideways is ours.
        <div
            ref={chartRef}
            role="slider"
            tabIndex={0}
            aria-label={strings.owner.incomeChartLabel}
            aria-valuemin={0}
            aria-valuemax={last}
            aria-valuenow={shown}
            aria-valuetext={strings.dates.dayNamesLower[weekday(days[shown].date)]+" "+amountText}
            onPointerDown={startPick}
            onPointerMove={(event)=>event.buttons&&pick(event)}
            onPointerUp={release}
            onPointerCancel={release}
            onBlur={release}
            onKeyDown={onKeyDown}
            className="touch-pan-y select-none rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <div className="px-1.5">
                <div ref={plotRef} className="relative">
                    <svg aria-hidden="true" viewBox={"0 0 "+WIDTH+" "+HEIGHT} preserveAspectRatio="none" className="block h-11.5 w-full overflow-visible text-accent">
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
                    {/* The inline styles: the place of the dot and of its label comes from the data. */}
                    <span
                        aria-hidden="true"
                        style={{left:left+"%",top:top+"%"}}
                        className={"absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent outline-3 outline-surface "+glide}
                    />
                    {/* Shifted left by the same % as its place: flush left on the first day, flush right on the last, never cut off.
                        Always there and only faded out, so it can glide and fade. */}
                    <span
                        aria-hidden="true"
                        style={{left:left+"%",top:top+"%",transform:"translate(-"+left+"%,calc(-100% - 8px))"}}
                        className={"tnum pointer-events-none absolute rounded-xs bg-ink-fill px-1.5 py-0.5 text-caption font-bold whitespace-nowrap text-on-ink "+glide+(picked===null?" opacity-0":"")}
                    >
                        {amountText}
                    </span>
                </div>
            </div>
            <div aria-hidden="true" className="mt-1.5 flex justify-between">
                {days.map((d,i)=>(
                    <span key={d.date} className={"w-5 text-center text-micro "+(i===shown?"font-extrabold text-ink":"font-semibold text-ink-soft")}>
                        {strings.dates.chartDays[weekday(d.date)]}
                    </span>
                ))}
            </div>
        </div>
    )
}
