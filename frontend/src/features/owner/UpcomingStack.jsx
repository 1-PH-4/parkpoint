import { ChevronDownRegular } from "@fluentui/react-icons";
import { useState } from "react";

import { strings } from "../../lib/strings";
import OwnerReservationRow from "./OwnerReservationRow";

const t=strings.owner
const CARD=84 // height of a reservation card, px (h-21)
const GAP=8 // gap between the cards when the stack is open
const PEEK=10 // how much of a card behind shows when the stack is closed
const PEEKED=2 // at most this many cards show behind the top one

// "Dnešné nadchádzajúce" as a stack that rolls out, the same idea as the vehicle choice of the booking form (VehicleStack):
// closed, the next reservation is on top and the others peek out behind it; the chevron (or a tap on the stack) opens it to one
// card per reservation, and the chevron closes it again. Open, a card opens the reservation detail as usual.
// With a single reservation it is a plain card, no chevron. `reservations` is already sorted, soonest first.
export default function UpcomingStack({reservations}){
    const [expanded,setExpanded]=useState(false)
    const n=reservations.length
    const open=expanded||n===1
    const height=open?n*CARD+(n-1)*GAP:CARD+Math.min(n-1,PEEKED)*PEEK

    return(
        <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <h2 className="text-segment font-bold text-ink-soft">{t.upcomingToday}</h2>
                    <span className="tnum flex h-6 min-w-6 items-center justify-center rounded-full bg-surface-sunken px-2 text-caption font-bold text-ink-soft">{n}</span>
                </div>
                {n>1&&(
                    <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={expanded?t.upcomingCollapse:t.upcomingExpand}
                        onClick={()=>setExpanded(!expanded)}
                        className="press flex size-9 items-center justify-center rounded-full bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <ChevronDownRegular fontSize={18} aria-hidden="true" className={"motion-safe:transition-transform motion-safe:duration-300 "+(expanded?"rotate-180":"")}/>
                    </button>
                )}
            </div>
            <div className="press-card">
                <div className="relative motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out" style={{height}}>
                    {reservations.map((reservation,i)=>{
                        const behind=Math.min(i,PEEKED)
                        return(
                            <div
                                key={reservation.id}
                                // Closed, the cards are only a picture: the tap button below opens the stack, and nothing behind it can be focused.
                                inert={!open||undefined}
                                className="absolute inset-x-0 top-0 origin-bottom motion-safe:transition motion-safe:duration-300 motion-safe:ease-out"
                                style={{
                                    zIndex:n-i,
                                    opacity:open||i<=PEEKED?1:0,
                                    transform:open?"translateY("+i*(CARD+GAP)+"px)":"translateY("+behind*PEEK+"px) scale("+(1-0.05*behind)+")",
                                }}
                            >
                                <OwnerReservationRow reservation={reservation}/>
                            </div>
                        )
                    })}
                    {!open&&(
                        <button data-card-tap type="button" aria-label={t.upcomingExpand} onClick={()=>setExpanded(true)} className="absolute inset-0 z-50 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"/>
                    )}
                </div>
            </div>
        </section>
    )
}
