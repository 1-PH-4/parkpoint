import { ChevronDownRegular } from "@fluentui/react-icons";
import { useState } from "react";

import { strings } from "../../lib/strings";
import TicketStub from "./TicketStub";

const t=strings.bookings
const H=84 // height of a stub
const GAP=10 // gap between stubs when expanded, and the offset of each level when collapsed

// "Nadchádzajúce": a heading with a count and a stack of stubs (mockup 3a collapsed, 3b expanded). Collapsed is the default.
// Collapsed, the stubs overlap with a 10px offset and 0.95 scale per level; a tap on the stack expands it.
// Expanded, they lie one under another and each opens its detail. The motion is plain CSS and is switched off by reduced motion.
// All cards stay visible while collapsed, as 3a draws it.
export default function UpcomingStack({bookings}){
    const [open,setOpen]=useState(false)
    const n=bookings.length
    const height=open?n*H+(n-1)*GAP:H+(n-1)*GAP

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
                        aria-expanded={open}
                        aria-label={open?t.collapse:t.expand}
                        onClick={()=>setOpen(!open)}
                        className="-mr-1 flex size-touch items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <span className="flex size-9 items-center justify-center rounded-full bg-surface-sunken">
                            <ChevronDownRegular fontSize={18} aria-hidden="true" className={"transition-transform duration-300 motion-reduce:transition-none "+(open?"rotate-180":"")}/>
                        </span>
                    </button>
                )}
            </div>
            {/* The only inline styles: the heights, offsets and scales are data (they depend on how many stubs there are). */}
            <div style={{height}} className="relative transition-all duration-350 ease-stack motion-reduce:transition-none">
                {bookings.map((booking,i)=>(
                    <TicketStub
                        key={booking.id}
                        booking={booking}
                        interactive={open||n===1}
                        style={{top:open?i*(H+GAP):i*GAP,zIndex:n-i,transform:"scale("+(open?1:1-0.05*i)+")"}}
                    />
                ))}
                {!open&&n>1&&(
                    <button type="button" aria-label={t.expandStack} onClick={()=>setOpen(true)} className="absolute inset-0 z-10 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"/>
                )}
            </div>
        </section>
    )
}
