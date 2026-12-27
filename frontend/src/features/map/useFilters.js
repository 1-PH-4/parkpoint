import { useCallback, useState } from "react";

import { getNow } from "../../api/clock";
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

// "Now" in Košice as a date and the minute of the day.
function readNow(){
    const iso=getNow()
    const time=new Date(iso).toLocaleTimeString("en-GB",{timeZone:"Europe/Bratislava",hour:"2-digit",minute:"2-digit",hourCycle:"h23"})
    return{date:localDate(iso),minutes:toMinutes(time)}
}

// The next half hour after now (09:11 -> 09:30, 09:30 -> 10:00); after 23:30 it is tomorrow 00:00.
export function nextStart(){
    const {date,minutes}=readNow()
    const next=Math.floor(minutes/30)*30+30
    return next>=DAY?{date:addDay(date),from:"00:00"}:{date,from:toTime(next)}
}

function defaults(){
    const start=nextStart()
    return{...start,to:toTime(toMinutes(start.from)+180),priceMax:"",type:"all",height:"1,9"}
}

// A start that has passed moves to the next half hour and the end moves with it, so the length stays. A later start is left alone.
function followClock(draft){
    const now=readNow()
    if(draft.date>now.date||(draft.date===now.date&&toMinutes(draft.from)>now.minutes)) return draft
    const duration=(toMinutes(draft.to)-toMinutes(draft.from)+DAY)%DAY
    const start=nextStart()
    return{...draft,...start,to:toTime(toMinutes(start.from)+duration)}
}

// Time rules (a change of date or Od). `prev` is the draft before the change, `next` after it.
function fixTimes(prev,next){
    let from=toMinutes(next.from)
    let to=toMinutes(next.to)
    const prevFrom=toMinutes(prev.from)
    const prevTo=toMinutes(prev.to)

    // Today, Od in the past: move it to the next half hour.
    const now=readNow()
    if(next.date===now.date&&from<=now.minutes) from=toMinutes(nextStart().from)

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
        // Do earlier than Od is fine (next day); Do equal to Od becomes Od + 30 minutes.
        setTo:(to)=>setDraft((current)=>({...current,to:to===current.from?toTime(toMinutes(to)+30):to})),
        apply:()=>setApplied(draft),
        // Back to the defaults AND no filter applied: every spot is shown again.
        reset:()=>{
            setDraft(defaults())
            setApplied(null)
        },
    }
}
