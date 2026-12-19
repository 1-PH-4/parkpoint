import { useState } from "react";

import { bookableEnds, bookableStarts, findNearestFreeDate, getDayState, getFreeIntervals } from "../../api/availability";
import { MOCK_NOW } from "../../api/mock/now";
import { calcPrice } from "../../lib/bookingPrice";

// The term of one booking: date, start and end (minutes since 00:00 of the date; the end may pass 1440).
// Every change keeps the end after the start and inside one free interval; the free times come from api/availability.
export default function useBooking(spot){
    const free=(date)=>getFreeIntervals(spot,date,MOCK_NOW)

    // A term starting at `from` on `date`, with `duration` minutes if they fit; null when the date has no free start.
    const make=(date,from,duration)=>{
        const intervals=free(date)
        const starts=bookableStarts(intervals)
        if(!starts.length) return null
        const start=starts.includes(from)?from:starts[0]
        const ends=bookableEnds(intervals,start)
        const wanted=start+duration
        const end=ends.includes(wanted)?wanted:(ends.filter((e)=>e<=wanted).at(-1)??ends[0])
        return{date,from:start,to:end}
    }

    const [term,setTerm]=useState(()=>{
        const date=findNearestFreeDate(spot,MOCK_NOW)
        return date?make(date,0,60):null
    })
    // Set when the server says someone else took the term while the customer was paying.
    const [taken,setTaken]=useState(false)

    const intervals=term?free(term.date):[]
    const change=(next)=>{
        setTaken(false)
        setTerm(next)
    }

    return{
        term,
        intervals,
        taken,
        setTaken,
        dayState:(date)=>getDayState(spot,date,MOCK_NOW),
        setDate:(date)=>change(make(date,term.from,term.to-term.from)),
        setFrom:(from)=>change(make(term.date,from,term.to-term.from)),
        setTo:(to)=>change({...term,to}),
        price:term?calcPrice(spot.price,term.from,term.to):null,
    }
}
