import { Fragment } from "react";

import { toTime } from "../../api/availability";
import { getNow } from "../../api/clock";
import { axisLayout, bufferStrips, reservationState } from "../../lib/dayAxis";
import { strings } from "../../lib/strings";
import ReservationBlock from "./ReservationBlock";

// The hours of one segment: the full ones from its start, each with the length of its white block (the last one may be shorter).
function hoursOf({a,b}){
    const hours=[]
    for(let minute=a;minute<=b;minute+=60) hours.push({minute,length:Math.min(60,b-minute)})
    return hours
}

// Only the open windows, one under the other. There is no line for the current time.
// `items` are [{reservation,from,to}] in minutes of the shown day.
export default function DayAxis({segments,items,onOpen}){
    const {px,y,parts,gap,height}=axisLayout(segments)
    const now=getNow()
    // An hour under one reservation from end to end has no white block: it would frame the pressed (shrunk) reservation.
    const covered=(minute,length)=>items.some(({from,to})=>from<=minute&&to>=minute+length)

    return(
        // Inline positions: they are computed from the times.
        <div className="relative" style={{height}}>
            {parts.map((part,i)=>(
                <div key={part.a}>
                    {i>0&&<p style={{top:part.top-gap/2-9}} className="absolute right-0 left-13 text-center text-label-sm leading-4.5 font-medium text-ink-secondary">{strings.owner.timeline.unavailable}</p>}
                    {hoursOf(part).map(({minute,length})=>(
                        <div key={minute} aria-hidden="true">
                            <span style={{top:y(minute)-8}} className="tnum absolute left-0 w-10 text-right text-label-sm font-medium text-ink-secondary">{toTime(minute)}</span>
                            {length>0&&!covered(minute,length)&&<span style={{top:y(minute)+1,height:px(length)-3}} className="absolute right-0 left-13 rounded-sm bg-surface shadow-hour"/>}
                        </div>
                    ))}
                </div>
            ))}
            {bufferStrips(items.map((item)=>[item.from,item.to]),segments).map(([from,to])=>(
                <span key={from} aria-hidden="true" style={{top:y(from),height:px(to-from)-2}} className="absolute right-0 left-13 z-1 rounded-xs bg-hatched"/>
            ))}
            {items.map(({reservation,from,to})=>{
                const top=y(Math.max(from,0))
                const blockHeight=y(to)-top-3
                return(
                    <Fragment key={reservation.id}>
                        {/* A plate in the page colour, 1px bigger than the block: it hides a partly covered white hour, so the
                            pressed block has only grey around it. It does not move with the press. */}
                        <span aria-hidden="true" style={{top,height:blockHeight+2}} className={"pointer-events-none absolute -right-px left-12.75 z-1 bg-surface-muted "+(from<0?"rounded-b-sm":"rounded-sm")}/>
                        <ReservationBlock
                            reservation={reservation}
                            state={reservationState(reservation,now)}
                            carried={from<0}
                            top={top+1}
                            height={blockHeight}
                            onOpen={()=>onOpen(reservation)}
                        />
                    </Fragment>
                )
            })}
        </div>
    )
}
