import { toTime } from "../../api/availability";
import { formatDuration, termMinutes } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { MIN_DURATION, TIME_STEP } from "../../lib/timeRules";
import { PX_PER_MINUTE, changeTerm, stepTerm } from "../../lib/timeline";
import { formatWindow } from "./bookingFormat";
import useAxisDrag from "./useAxisDrag";

const t=strings.booking

const KEYS={ArrowUp:-TIME_STEP,ArrowLeft:-TIME_STEP,ArrowDown:TIME_STEP,ArrowRight:TIME_STEP}
const handle="absolute flex size-touch cursor-ns-resize touch-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-selected"

// The black block of the chosen time: drag it to move it, drag a round handle (or use the arrow keys on it) to resize it.
export default function ChosenBlock({free,term,top,scrollRef,onChange}){
    const drag=useAxisDrag(scrollRef,term,(kind,start,delta,direction)=>{
        const next=changeTerm(free,start,kind,delta)
        onChange(next)
        const further=changeTerm(free,next,kind,direction*TIME_STEP)
        return further.from!==next.from||further.to!==next.to
    })
    const {from,to}=term
    const [lo,hi]=free.find(([a,b])=>a<=from&&to<=b)??[from,to]

    const onKeyDown=(event)=>{
        const kind=event.target.dataset.drag
        const delta=KEYS[event.key]
        if(!delta||!kind) return
        event.preventDefault()
        onChange(stepTerm(free,term,kind,delta))
        const button=event.target
        // After the next draw, so the axis follows the handle to its new place.
        requestAnimationFrame(()=>button.scrollIntoView({block:"nearest"}))
    }
    const slider=(kind,label,value,min,max,position)=>(
        <button
            type="button"
            role="slider"
            data-drag={kind}
            aria-label={label}
            aria-orientation="vertical"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            aria-valuetext={toTime(value)}
            className={handle+" "+position}
        >
            <span className="size-3.5 rounded-full border-3 border-ink-fill bg-fixed-white"/>
        </button>
    )

    return(
        // Inline: the place and the height follow from the times.
        <div
            {...drag}
            onKeyDown={onKeyDown}
            data-drag="move"
            style={{top,height:(to-from)*PX_PER_MINUTE-1}}
            className="absolute right-0 left-13 z-10 cursor-grab touch-none rounded-sm bg-ink-fill text-on-ink"
        >
            <div className="pointer-events-none flex justify-between gap-2 px-3.5 py-3 text-label font-bold whitespace-nowrap">
                <span className="tnum">{formatWindow(from,to)}</span>
                <span className="font-medium">{formatDuration(termMinutes(term.date,from,to))}</span>
            </div>
            {slider("start",t.startTitle,from,lo,to-MIN_DURATION,"-top-5.5 left-3.5")}
            {slider("end",t.endTitle,to,from+MIN_DURATION,hi,"right-3.5 -bottom-5.5")}
        </div>
    )
}
