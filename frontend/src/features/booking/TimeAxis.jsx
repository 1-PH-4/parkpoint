import { useLayoutEffect, useRef } from "react";

import { toTime } from "../../api/availability";
import { strings } from "../../lib/strings";
import { PX_PER_MINUTE, moveTo, occupiedRanges } from "../../lib/timeline";
import { formatWindow } from "./bookingFormat";
import ChosenBlock from "./ChosenBlock";

const t=strings.booking

const hourLabel="tnum pointer-events-none absolute left-0 w-10 text-right text-label-sm "
const chip="-mx-1.5 rounded-xs bg-surface-hatch px-1.5"

// The scrolling day: white hours inside the owner's windows, hatched occupied times and the chosen block on top.
export default function TimeAxis({windows,free,term,onChange}){
    const scrollRef=useRef(null)
    const axisRef=useRef(null)
    const origin=windows[0][0]
    const end=windows.at(-1)[1]
    const y=(minutes)=>(minutes-origin)*PX_PER_MINUTE

    // A long day opens at the chosen time.
    useLayoutEffect(()=>{
        const box=scrollRef.current
        if(y(term.to)>box.clientHeight-60) box.scrollTop=y(term.from)-60
        // Only when the screen opens; later the customer scrolls.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[])

    const blocks=[] // the white hours, cut to the windows
    for(const [a,b] of windows){
        for(let hour=Math.floor(a/60)*60;hour<b;hour+=60) blocks.push([Math.max(a,hour),Math.min(b,hour+60)])
    }
    const labels=[] // full hours; one gives way to the chosen time next to it
    for(let x=Math.ceil(origin/60)*60;x<=end;x+=60){
        if(Math.abs(x-term.from)>=10&&Math.abs(x-term.to)>=10) labels.push(x)
    }
    // Between two windows of one day.
    const closed=windows.slice(1).map(([a],i)=>[windows[i][1],a])
    // Inline everywhere below: places and heights follow from the times.
    const place=([a,b])=>({top:y(a)+1,height:Math.max(0,y(b)-y(a)-3)})

    const onClick=(event)=>{
        if(event.target.closest("[data-drag]")) return
        const next=moveTo(free,term,origin+(event.clientY-axisRef.current.getBoundingClientRect().top)/PX_PER_MINUTE)
        if(next) onChange(next)
    }

    return(
        <div ref={scrollRef} className="scrollbar-none min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain py-5 pr-4 pl-3">
            {/* The click is a shortcut for pointers; with a keyboard the arrows on the handles do the same (stepTerm). */}
            <div ref={axisRef} onClick={onClick} style={{height:y(end)}} className="relative cursor-pointer select-none">
                {blocks.map((range)=><div key={range[0]} aria-hidden="true" style={place(range)} className="absolute right-0 left-13 rounded-sm bg-surface shadow-hour"/>)}
                {closed.map((range)=>(
                    <p key={range[0]} style={place(range)} className="absolute right-0 left-13 flex cursor-default items-center justify-center overflow-hidden text-label text-ink-secondary">
                        <span className={place(range).height<24?"sr-only":""}>{t.unavailable}</span>
                    </p>
                ))}
                {labels.map((x)=><span key={x} aria-hidden="true" style={{top:y(x)-8}} className={hourLabel+"font-medium text-ink-secondary"}>{toTime(x)}</span>)}
                {occupiedRanges(windows,free).map(([a,b])=>{
                    const short=y(b)-y(a)<40 // no room for text: it is left to screen readers
                    return(
                        <div key={a} style={place([a,b])} className={"bg-hatched absolute right-0 left-13 flex cursor-default items-start justify-between rounded-sm px-3.5 py-2.5 text-label text-ink-muted"+(short?" overflow-hidden":"")}>
                            <span className={short?"sr-only":chip}>{t.occupied}</span>
                            <span className={short?"sr-only":chip+" tnum"}>{formatWindow(a,b)}</span>
                        </div>
                    )
                })}
                {[term.from,term.to].map((x,i)=><span key={i} aria-hidden="true" style={{top:y(x)-8}} className={hourLabel+"z-10 font-extrabold text-ink"}>{toTime(x)}</span>)}
                <ChosenBlock free={free} term={term} top={y(term.from)} scrollRef={scrollRef} onChange={onChange}/>
            </div>
        </div>
    )
}
