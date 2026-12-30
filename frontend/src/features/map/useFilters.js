import { useCallback, useState } from "react";

import { getNow } from "../../api/clock";
import { localDate } from "../../lib/formatDate";
import { MIN_DURATION, nextStep } from "../../lib/timeRules";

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

// "Now" in Košice as a date and the minute of the day.
function readNow(){
    const iso=getNow()
    const time=new Date(iso).toLocaleTimeString("en-GB",{timeZone:"Europe/Bratislava",hour:"2-digit",minute:"2-digit",hourCycle:"h23"})
    return{date:localDate(iso),minutes:toMinutes(time)}
}

// The next 10 minutes after now (09:11 -> 09:20, 09:20 -> 09:30); after 23:50 it is tomorrow 00:00.
export function nextStart(now=readNow()){
    const {date,minutes}=now
    const next=nextStep(minutes)
    return next>=DAY?{date:addDay(date),from:"00:00"}:{date,from:toTime(next)}
}

function defaults(){
    const start=nextStart()
    return{...start,to:toTime(toMinutes(start.from)+180),priceMax:"",type:"all",height:"1,9"}
}

// A start that has passed moves to the next 10 minutes and the end moves with it, so the length stays. A later start is left alone.
export function followClock(draft,now=readNow()){
    if(draft.date>now.date||(draft.date===now.date&&toMinutes(draft.from)>now.minutes)) return draft
    const duration=(toMinutes(draft.to)-toMinutes(draft.from)+DAY)%DAY
    const start=nextStart(now)
    return{...draft,...start,to:toTime(toMinutes(start.from)+duration)}
}

// Time rules (a change of date or Od). `prev` is the draft before the change, `next` after it.
function fixTimes(prev,next){
    let {date}=next
    let from=toMinutes(next.from)
    let to=toMinutes(next.to)
    const prevFrom=toMinutes(prev.from)
    const prevTo=toMinutes(prev.to)

    // Today, Od in the past: move it to the next 10 minutes.
    const now=readNow()
    // After 23:50 the next start is tomorrow 00:00, so the date moves too.
    if(date===now.date&&from<=now.minutes){
        const start=nextStart(now)
        date=start.date
        from=toMinutes(start.from)
    }

    // Od moved and Do is no longer after it, or the term got too short: keep the previous duration.
    // An overnight interval the user chose (Do earlier than Od) stays overnight, unless Do now equals Od.
    if(from!==prevFrom){
        const wasOvernight=prevTo<prevFrom
        const duration=(prevTo-prevFrom+DAY)%DAY||MIN_DURATION
        if((to-from+DAY)%DAY<MIN_DURATION||(!wasOvernight&&to<from)) to=from+duration
    }

    return{...next,date,from:toTime(from),to:toTime(to)}
}

// `applied` is null until the first "Použiť": nothing is filtered before that.
// `draft` is what the open sheet edits; it becomes `applied` only on apply().
// To wire the API later, send `applied` with the spots request.
export default function useFilters(){
    const [applied,setApplied]=useState(null)
    const [draft,setDraft]=useState(defaults)

    // Stable, so the sheet can call it from a timer.
    const tick=useCallback(()=>setDraft(followClock),[])

    return{
        tick,
        applied,
        draft,
        open:()=>setDraft(followClock(applied??defaults())),
        update:(key,value)=>setDraft((current)=>({...current,[key]:value})),
        setDate:(date)=>setDraft((current)=>fixTimes(current,{...current,date})),
        setFrom:(from)=>setDraft((current)=>fixTimes(current,{...current,from})),
        // Do earlier than Od is fine (next day); a term shorter than 30 minutes (or empty) becomes Od + 30 minutes.
        setTo:(to)=>setDraft((current)=>{
            const from=toMinutes(current.from)
            const short=(toMinutes(to)-from+DAY)%DAY<MIN_DURATION
            return{...current,to:short?toTime(from+MIN_DURATION):to}
        }),
        apply:()=>setApplied(draft),
        // Back to the defaults AND no filter applied: every spot is shown again.
        reset:()=>{
            setDraft(defaults())
            setApplied(null)
        },
    }
}
