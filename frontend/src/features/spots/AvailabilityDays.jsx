import { useState } from "react";

import { getDayWindows } from "../../api/availability";
import { APP_NOW } from "../../api/clock";
import { localDate, sevenDays } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { windowText } from "../../lib/timeWindow";
import DayStrip from "./DayStrip";

const t=strings.spotDetail

// "Kedy je voľné" of the spot detail: seven days and the time of the selected one. Informational only, it is not carried into
// the booking form. Times taken by other reservations are not shown here, the booking screen shows them.
export default function AvailabilityDays({spot}){
    const days=sevenDays(localDate(APP_NOW)).map((day)=>{
        const text=getDayWindows(spot,day.date).map(windowText).join(", ")
        return{...day,text,available:Boolean(text),info:text?t.dayFree+" "+text:t.dayUnavailable}
    })
    const [selected,setSelected]=useState(()=>days.find((day)=>day.available)?.date??null)
    const current=days.find((day)=>day.date===selected)

    return(
        <div className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-heading">{t.whenFree}</h3>
                <span className="tnum text-right text-button-sm font-bold">{current?current.text:t.noFreeTime}</span>
            </div>
            <DayStrip days={days} selected={selected} onSelect={setSelected} label={t.whenFree}/>
        </div>
    )
}
