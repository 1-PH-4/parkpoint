import { useState } from "react";

import { MOCK_NOW } from "../../api/mock/now";
import { localDate } from "../../lib/formatDate";

const DAY=1440

// "09:30" -> 570 and back. Working in minutes keeps the time rules below simple.
const toMinutes=(time)=>{
    const [hours,minutes]=time.split(":")
    return +hours*60+ +minutes
}
const toTime=(minutes)=>{
    const m=((minutes%DAY)+DAY)%DAY
    return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")
}

const addDay=(date)=>new Date(Date.parse(date+"T00:00:00Z")+DAY*60000).toISOString().slice(0,10)

// Today and the minute of the day, read from MOCK_NOW (never from the real clock).
const today=localDate(MOCK_NOW)
const nowMinutes=toMinutes(new Date(MOCK_NOW).toLocaleTimeString("en-GB",{timeZone:"Europe/Bratislava",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}))
// The next half hour after now (09:11 -> 09:30, 09:30 -> 10:00).
const nextHalfHour=Math.floor(nowMinutes/30)*30+30

// shortcut: after 23:30 the next half hour is tomorrow 00:00 and the date is not moved; fine for a mock "now".
const startFrom=nextHalfHour%DAY
const initial={
    date:nextHalfHour>=DAY?addDay(today):today,
    from:toTime(startFrom),
    to:toTime(startFrom+180),
    priceMax:"2,00",
    type:"outdoor",
    height:"1,9",
}

// Time rules (a change of date or Od). `prev` is the draft before the change, `next` after it.
function fixTimes(prev,next){
    let from=toMinutes(next.from)
    let to=toMinutes(next.to)
    const prevFrom=toMinutes(prev.from)
    const prevTo=toMinutes(prev.to)

    // Today, Od in the past: move it to the next half hour.
    if(next.date===today&&from<nowMinutes) from=nextHalfHour%DAY

    // Od moved and Do is no longer after it: keep the previous duration.
    // An overnight interval the user chose (Do earlier than Od) stays overnight, unless Do now equals Od.
    if(from!==prevFrom){
        const wasOvernight=prevTo<prevFrom
        const duration=(prevTo-prevFrom+DAY)%DAY||30
        if(to===from||(!wasOvernight&&to<from)) to=from+duration
    }

    return{...next,from:toTime(from),to:toTime(to)}
}

// `applied` is null until the first "Použiť": nothing is filtered before that.
// `draft` is what the open sheet edits; it becomes `applied` only on apply().
// To wire the API later, send `applied` with the spots request.
export default function useFilters(){
    const [applied,setApplied]=useState(null)
    const [draft,setDraft]=useState(initial)

    return{
        applied,
        draft,
        open:()=>setDraft(applied??initial),
        update:(key,value)=>setDraft((current)=>({...current,[key]:value})),
        setDate:(date)=>setDraft((current)=>fixTimes(current,{...current,date})),
        setFrom:(from)=>setDraft((current)=>fixTimes(current,{...current,from})),
        // Do earlier than Od is fine (next day); Do equal to Od becomes Od + 30 minutes.
        setTo:(to)=>setDraft((current)=>({...current,to:to===current.from?toTime(toMinutes(to)+30):to})),
        apply:()=>setApplied(draft),
        // Back to the defaults AND no filter applied: every spot is shown again.
        reset:()=>{
            setDraft(initial)
            setApplied(null)
        },
    }
}
