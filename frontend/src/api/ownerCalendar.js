import { toMinutes, WEEKDAYS } from "./availability";
import { mockSpotCalendar } from "./mock/spotCalendar";
import { getSchedule } from "./ownerSchedule";

// Store 3 of 3: what the owner changed for single dates, per spot:
// { one_off_windows:[{date,from,to}], blocks:[{date,from,to}], reservations:[{date,from,to,plate}] }.
// shortcut: in memory and mock only, lost on reload; becomes GET/POST/DELETE /api/... with the backend.
// Rules kept here, whatever a screen does:
//  - a window with a confirmed reservation anywhere inside it can not be blocked or removed (the whole window is locked);
//  - nothing writes to `reservations`: a change of the calendar or the weekly schedule never changes a booking;
//  - a block is not the same as pausing the listing (that is a status of the spot, not built here).
// A block repeats the times of the regular window it blocks, so a block always matches one window.
let calendars=mockSpotCalendar
const listeners=new Set()
const emit=()=>listeners.forEach((listener)=>listener())
const emptyCalendar={one_off_windows:[],blocks:[],reservations:[]}

export const getCalendar=(spotId)=>calendars[spotId]??emptyCalendar

export function subscribeCalendar(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

const DAY=1440
// A window or booking as absolute minutes [start, end]; an end that is not later than the start continues into the next day.
function span({date,from,to}){
    const day=Date.parse(date+"T00:00:00Z")/60000
    const start=day+toMinutes(from)
    let end=day+toMinutes(to)
    if(end<=start) end+=DAY
    return[start,end]
}
const overlaps=(a,b)=>a[0]<b[1]&&b[0]<a[1]
const isReserved=(calendar,window)=>calendar.reservations.some((r)=>overlaps(span(window),span(r)))
const sameWindow=(a,b)=>a.date===b.date&&a.from===b.from&&a.to===b.to

// What one date shows (pure: pass the snapshots). items: the day's windows, each {kind:"regular"|"blocked"|"one_off", date, from, to, reserved};
// reservations: the bookings of that date. A day has at most one window (the mockup), so `items` has 0 or 1 entries in practice.
export function getDayItems(calendar,week,date){
    const day=week[WEEKDAYS[new Date(date+"T00:00:00Z").getUTCDay()]]
    const items=[]
    if(day.enabled){
        const regular={date,from:day.from,to:day.to}
        const blocked=calendar.blocks.some((block)=>sameWindow(block,regular))
        items.push({...regular,kind:blocked?"blocked":"regular",reserved:isReserved(calendar,regular)})
    }
    for(const window of calendar.one_off_windows.filter((w)=>w.date===date)){
        items.push({...window,kind:"one_off",reserved:isReserved(calendar,window)})
    }
    return{items,reservations:calendar.reservations.filter((r)=>r.date===date)}
}

// The dot in the month grid: the day has a window customers can book (a blocked one does not count).
export const hasBookableWindow=(calendar,week,date)=>getDayItems(calendar,week,date).items.some((item)=>item.kind!=="blocked")

const refuse=(code)=>Object.assign(new Error(code),{code})
const setCalendar=(spotId,patch)=>{
    calendars={...calendars,[spotId]:{...getCalendar(spotId),...patch}}
    emit()
}

// Block the regular window of one date. Throws code "reserved" when a booking is inside it, "no_window" when there is nothing to block.
export function blockWindow(spotId,date){
    const calendar=getCalendar(spotId)
    const item=getDayItems(calendar,getSchedule(spotId),date).items.find((i)=>i.kind==="regular")
    if(!item) throw refuse("no_window")
    if(item.reserved) throw refuse("reserved")
    setCalendar(spotId,{blocks:[...calendar.blocks,{date,from:item.from,to:item.to}]})
}

export function unblockWindow(spotId,date){
    const calendar=getCalendar(spotId)
    const item=getDayItems(calendar,getSchedule(spotId),date).items.find((i)=>i.kind==="blocked")
    if(!item) return
    setCalendar(spotId,{blocks:calendar.blocks.filter((block)=>!sameWindow(block,item))})
}

// Add a one-off window on a day that has no window yet. Throws "invalid" for from = to, "day_taken" when the day already has a window.
export function addOneOffWindow(spotId,window){
    if(window.from===window.to) throw refuse("invalid")
    const calendar=getCalendar(spotId)
    if(getDayItems(calendar,getSchedule(spotId),window.date).items.length) throw refuse("day_taken")
    setCalendar(spotId,{one_off_windows:[...calendar.one_off_windows,window]})
}

export function removeOneOffWindow(spotId,window){
    const calendar=getCalendar(spotId)
    if(isReserved(calendar,window)) throw refuse("reserved")
    setCalendar(spotId,{one_off_windows:calendar.one_off_windows.filter((w)=>!sameWindow(w,window))})
}
