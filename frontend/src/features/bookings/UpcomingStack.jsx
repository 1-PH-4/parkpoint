import { ChevronDownRegular } from "@fluentui/react-icons";
import { useState } from "react";

import { strings } from "../../lib/strings";
import TicketStub from "./TicketStub";

const t=strings.bookings
// The same sizes and motion as the stack on Prehľad (features/owner/UpcomingStack).
const CARD=84 // height of a stub, px (h-21)
const GAP=8 // gap between the stubs when the stack is open
const PEEK=10 // how much of a stub behind shows when the stack is closed
const PEEKED=2 // at most this many stubs show behind the top one

// "Nadchádzajúce": a heading with a count and a stack of stubs (mockup 3a collapsed, 3b expanded). Collapsed is the default;
// a tap on the stack or the chevron expands it, and then each stub opens its detail.
export default function UpcomingStack({bookings}){
    const [expanded,setExpanded]=useState(false)
    const n=bookings.length
    const open=expanded||n===1
    const height=open?n*CARD+(n-1)*GAP:CARD+Math.min(n-1,PEEKED)*PEEK

    return(
        <section aria-labelledby="upcoming-heading" className="mt-3">
            <div className="flex items-center justify-between">
                <h2 id="upcoming-heading" className="flex items-center gap-2 text-segment font-bold text-ink-soft">
                    {t.upcoming}
                    <span className="flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-border px-1.5 text-caption font-extrabold text-ink">{n}</span>
                </h2>
                {n>1&&(
                    <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={expanded?t.collapse:t.expand}
                        onClick={()=>setExpanded(!expanded)}
                        className="press -mr-1 flex size-touch items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <span className="flex size-9 items-center justify-center rounded-full bg-surface-sunken">
                            <ChevronDownRegular fontSize={18} aria-hidden="true" className={"motion-safe:transition-transform motion-safe:duration-300 "+(expanded?"rotate-180":"")}/>
                        </span>
                    </button>
                )}
            </div>
            {/* The only inline styles: the heights, offsets and scales are data (they depend on how many stubs there are). */}
            <div className="press-card">
                <div style={{height}} className="relative motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out">
                    {bookings.map((booking,i)=>{
                        const behind=Math.min(i,PEEKED)
                        return(
                            // This box stays the same element open and closed, so the browser can animate it from one place to the other.
                            <div
                                key={booking.id}
                                inert={!open||undefined}
                                className="absolute inset-x-0 top-0 origin-bottom motion-safe:transition motion-safe:duration-300 motion-safe:ease-out"
                                style={{
                                    zIndex:n-i,
                                    opacity:open||i<=PEEKED?1:0,
                                    transform:open?"translateY("+i*(CARD+GAP)+"px)":"translateY("+behind*PEEK+"px) scale("+(1-0.05*behind)+")",
                                }}
                            >
                                <TicketStub booking={booking}/>
                            </div>
                        )
                    })}
                    {!open&&(
                        <button data-card-tap type="button" aria-label={t.expandStack} onClick={()=>setExpanded(true)} className="absolute inset-0 z-50 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"/>
                    )}
                </div>
            </div>
        </section>
    )
}
