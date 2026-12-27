// Filter logic for the mock data. Temporary: when the API is agreed, send `filters` as request parameters and delete this file.
// filters: {date:"2026-11-26", from:"09:30", to:"12:30", priceMax:"2,00", type:"all"|"outdoor"|"covered"}; null = nothing applied yet.
import { getBusyRanges, getFreeIntervals, toMinutes } from "../../api/availability";
import { getNow } from "../../api/clock";

const DAY=1440

const nextDate=(date)=>new Date(Date.parse(date+"T00:00:00Z")+DAY*60000).toISOString().slice(0,10)

// Free for the request when the whole interval fits inside ONE free interval: the same time the cards count,
// with reservations and blocks. An interval past midnight must also end before the next day's first booking or block.
function isFree(spot,date,from,to){
    if(!getFreeIntervals(spot,date,getNow()).some(([start,end])=>from>=start&&to<=end)) return false
    return to<=DAY||getBusyRanges(spot,nextDate(date)).every(([start])=>start+DAY>=to)
}

export function filterSpots(spots,filters){
    if(!filters) return spots

    // "2,50" -> 2.5; empty or invalid means no limit.
    const max=parseFloat(filters.priceMax.replace(",","."))
    const from=toMinutes(filters.from)
    let to=toMinutes(filters.to)
    if(to<=from) to+=DAY // Do earlier than Od means the next day (overnight parking)

    return spots.filter((spot)=>{
        if(filters.type!=="all"&&spot.spot_type!==filters.type) return false
        if(Number.isFinite(max)&&spot.price>max) return false
        return isFree(spot,filters.date,from,to)
    })
}
