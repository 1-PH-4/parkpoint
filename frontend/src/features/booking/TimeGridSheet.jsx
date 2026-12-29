import { useState } from "react";

import { bookableEnds, bookableStarts, toTime } from "../../api/availability";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { strings } from "../../lib/strings";

const t=strings.booking

// The time picker of the booking screen (mockup 12e, 12f): one sheet for the start and the end, with a switch between them.
// Only times that can be chosen are shown. Picking a start shows its ends at once; "Potvrdiť" applies both.
export default function TimeGridSheet({side:openedSide,subtitle,intervals,term,onConfirm,onClose}){
    const [side,setSide]=useState(openedSide) // "from" | "to"
    const [picked,setPicked]=useState(term)

    const starts=bookableStarts(intervals)
    // A picked start that has passed meanwhile gives way to the term, which follows the clock.
    const draft=starts.includes(picked.from)?picked:term
    const isFrom=side==="from"
    const options=isFrom?starts:bookableEnds(intervals,draft.from)

    const pick=(minutes)=>{
        if(!isFrom) return setPicked({from:draft.from,to:minutes})
        if(minutes!==draft.from) setPicked({from:minutes,to:minutes+30})
        setSide("to")
    }

    const toggle=(
        <div role="group" aria-label={t.sideLabel} className="flex rounded-full bg-surface-button p-1">
            {[["from",t.from],["to",t.to]].map(([key,label])=>(
                <button
                    key={key}
                    type="button"
                    aria-pressed={side===key}
                    onClick={()=>setSide(key)}
                    className={"flex h-touch items-center gap-1.25 rounded-full px-3.25 text-segment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(side===key?"bg-surface shadow-segment":"")}
                >
                    <span className="font-medium text-ink-secondary">{label}</span>
                    <span className="tnum font-bold">{toTime(draft[key])}</span>
                </button>
            ))}
        </div>
    )
    const title=(
        <>
            <span className="block font-extrabold leading-7 tracking-title">{t.timeTitle}</span>
            <span className="block text-body-sm text-ink-secondary">{subtitle}</span>
        </>
    )

    return(
        <BottomSheet handle title={title} titleAction={toggle} onClose={onClose}>
            {(close)=>(
                <div className="flex flex-col gap-4">
                    {/* The key starts each side at the top of its grid, at the nearest free time. */}
                    <div key={side} role="group" aria-label={isFrom?t.startTitle:t.endTitle} className="-mx-1 -mb-1 grid max-h-70 grid-cols-4 content-start gap-2 overflow-y-auto p-1 pt-2">
                        {options.map((minutes)=>{
                            const selected=minutes===draft[side]
                            return(
                                <button
                                    key={minutes}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={()=>pick(minutes)}
                                    className={"press tnum flex h-12 items-center justify-center rounded-day text-subhead font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(selected?"bg-ink text-on-ink":"bg-surface-muted")}
                                >
                                    {toTime(minutes)}
                                </button>
                            )
                        })}
                    </div>
                    <div className="-mx-gutter border-t border-border px-gutter pt-3">
                        <Button className="w-full" onClick={()=>{onConfirm(draft);close()}}>{t.confirm}</Button>
                    </div>
                </div>
            )}
        </BottomSheet>
    )
}
