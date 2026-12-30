import { useCallback, useState } from "react";

import { bookableEnds, bookableStarts, findNearestFreeDate, getAxisWindows, getDayState, getFreeIntervals, toMinutes } from "../../api/availability";
import { getNow } from "../../api/clock";
import { calcPrice } from "../../lib/bookingPrice";
import { formatTime, localDate, termMinutes } from "../../lib/formatDate";

// A term starting at `from` on `date`, with `duration` minutes if they fit; null when the date has no free start.
function make(spot,date,from,duration){
    const intervals=getFreeIntervals(spot,date,getNow())
    const starts=bookableStarts(intervals)
    if(!starts.length) return null
    const start=starts.includes(from)?from:starts[0]
    const ends=bookableEnds(intervals,start)
    const wanted=start+duration
    const end=ends.includes(wanted)?wanted:(ends.filter((e)=>e<=wanted).at(-1)??ends[0])
    return{date,from:start,to:end}
}

function firstTerm(spot,duration){
    const date=findNearestFreeDate(spot,getNow())
    return date?make(spot,date,0,duration):null
}

// A start that has passed moves to the next free 10 minutes where the same length fits. A start in the future stays.
function followClock(spot,term){
    if(!term) return term
    const now=getNow()
    const today=localDate(now)
    if(term.date>today||(term.date===today&&term.from>toMinutes(formatTime(now)))) return term
    const duration=term.to-term.from
    const intervals=getFreeIntervals(spot,term.date,now)
    const starts=bookableStarts(intervals)
    const fits=starts.find((start)=>bookableEnds(intervals,start).includes(start+duration))
    return make(spot,term.date,fits??starts[0],duration)??firstTerm(spot,duration)
}

// The term of one booking: date, start and end (minutes since 00:00 of the date; the end may pass 1440).
// Every change keeps the end after the start and inside one free interval; the free times come from api/availability.
export default function useBooking(spot){
    const [term,setTerm]=useState(()=>firstTerm(spot,60))
    const [now,setNow]=useState(getNow)
    // Set when the server says someone else took the term while the customer was paying.
    const [taken,setTaken]=useState(false)

    // The booking screen calls this on a timer, so the offered times and a passed start follow the clock.
    const tick=useCallback(()=>{
        setNow(getNow())
        setTerm((current)=>followClock(spot,current))
    },[spot])

    const change=(next)=>{
        setTaken(false)
        setTerm(next)
    }

    return{
        term,
        intervals:term?getFreeIntervals(spot,term.date,now):[],
        // From the same `now` as `intervals`, so the two never disagree. Empty once today's last window has ended.
        axisWindows:term?getAxisWindows(spot,term.date,now):[],
        taken,
        setTaken,
        tick,
        dayState:(date)=>getDayState(spot,date,now),
        setDate:(date)=>change(make(spot,date,term.from,term.to-term.from)),
        setTimes:({from,to})=>change({...term,from,to}),
        price:term?calcPrice(spot.price,termMinutes(term.date,term.from,term.to)):null,
    }
}
