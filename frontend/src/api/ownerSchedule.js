import { mockOwnerSchedules } from "./mock/ownerSchedules";
import { simulateSave } from "./ownerSave";

// Store 2 of 3: the weekly schedule of each owner spot, { mon..sun: {enabled, from, to} }.
// shortcut: in memory and mock only, lost on reload; becomes GET/PUT /api/... with the backend.
// Saving a schedule never touches reservations: they live in the calendar store and nothing here writes to them.
const WEEK_KEYS=["mon","tue","wed","thu","fri","sat","sun"]
let schedules=mockOwnerSchedules
const listeners=new Set()
const emit=()=>listeners.forEach((listener)=>listener())

// A spot without a stored schedule is closed all week. One shared object, so the snapshot stays the same between renders.
const closedWeek=Object.fromEntries(WEEK_KEYS.map((key)=>[key,{enabled:false,from:"09:00",to:"17:00"}]))

export const getSchedule=(spotId)=>schedules[spotId]??closedWeek

export function subscribeSchedule(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

export async function saveSchedule(spotId,week){
    // A window that starts and ends at the same time would mean 24 hours; the sheet never offers it.
    if(WEEK_KEYS.some((key)=>week[key].from===week[key].to)) throw Object.assign(new Error("Invalid window"),{code:"invalid"})
    await simulateSave()
    schedules={...schedules,[spotId]:week}
    emit()
}

export {WEEK_KEYS}
