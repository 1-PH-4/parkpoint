import { useState } from "react";

import { WEEKDAYS, weeklyWindow } from "../../api/availability";
import { APP_NOW } from "../../api/clock";
import { weekday } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { windowText } from "../../lib/timeWindow";

const t=strings.spotDetail
const KEYS=["mon","tue","wed","thu","fri","sat","sun"]

const chip="press relative flex h-9 flex-1 items-center justify-center rounded-sm text-label-sm font-bold before:absolute before:-inset-y-1 before:inset-x-0 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// The "Voľné" block of the spot detail: the window of the selected weekday and seven day chips.
// Informational only: it is not carried into the booking form (a weekday is not a date; one-off windows, blocks and
// reservations are resolved only when the date is chosen there). A window that ends earlier than it starts runs into the next day.
export default function AvailabilityDays({spot}){
    const windows=KEYS.map((key)=>weeklyWindow(spot,key))
    // The nearest day with a window, counting from today (APP_NOW).
    const [selected,setSelected]=useState(()=>{
        const today=weekday(APP_NOW)
        for(let i=0;i<7;i++){
            const key=WEEKDAYS[(today+i)%7]
            if(weeklyWindow(spot,key)) return key
        }
        return null
    })

    const current=selected&&weeklyWindow(spot,selected)

    return(
        <div className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between">
                <h3 className="text-heading">{t.free}</h3>
                <span className="tnum text-num-sm">{current?windowText(current):t.noFreeTime}</span>
            </div>
            <div role="group" aria-label={t.free} className="flex gap-1.5">
                {KEYS.map((key,i)=>{
                    const window=windows[i]
                    const name=strings.dates.dayNames[i]
                    if(!window){
                        return(
                            <button key={key} type="button" disabled aria-label={name+", "+t.dayUnavailable} className={chip+" bg-surface-muted text-ink-subtle"}>
                                {strings.dates.calendarDays[i]}
                            </button>
                        )
                    }
                    const isSelected=key===selected
                    return(
                        <button
                            key={key}
                            type="button"
                            aria-pressed={isSelected}
                            aria-label={name+", "+t.dayFree+" "+windowText(window)}
                            onClick={()=>setSelected(key)}
                            className={chip+" "+(isSelected?"bg-accent text-on-accent":"bg-ink text-on-ink")}
                        >
                            {strings.dates.calendarDays[i]}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
