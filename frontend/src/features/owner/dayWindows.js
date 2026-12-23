import { overlaps, span, WEEK_KEYS } from "../../api/ownerAvailability";
import { getConfirmedReservations } from "../../api/ownerSpotReservations";
import { formatTime, localDate } from "../../lib/formatDate";

const weekdayKey=(date)=>WEEK_KEYS[(new Date(date+"T00:00:00Z").getUTCDay()+6)%7]

// What one date shows in the owner calendar (5e). Pure: pass the calendar of the spot.
// items: the day's window, each {kind:"regular"|"blocked"|"one_off", date, from, to, reserved}. A recurring window comes first;
// a date has either a recurring window or a one-off one (the store refuses both), so there are 0 or 1 items.
// reservations: the confirmed bookings that start on the date, {from,to,plate}. They are shown under the window and are not part of the calendar.
// provisional: the reservations come from getConfirmedReservations, which the backend does not provide yet.
export function getDayItems(calendar,spotId,date){
    const reservations=getConfirmedReservations(spotId).filter((r)=>localDate(r.starts_at)===date)
        .map((r)=>({from:formatTime(r.starts_at),to:formatTime(r.ends_at),plate:r.plate}))
    const taken=(window)=>reservations.some((r)=>overlaps(span(date,window.from,window.to),span(date,r.from,r.to)))
    const items=[]
    const weekly=calendar.weekly_windows[weekdayKey(date)]
    if(weekly) items.push({...weekly,date,kind:calendar.blocked_dates.includes(date)?"blocked":"regular",reserved:taken(weekly)})
    for(const window of calendar.one_off_windows.filter((w)=>w.date===date)) items.push({...window,kind:"one_off",reserved:taken(window)})
    return{items,reservations}
}

// The dot in the month grid: the day has a window customers can book (a blocked one does not count).
export const hasBookableWindow=(calendar,date)=>
    (!!calendar.weekly_windows[weekdayKey(date)]&&!calendar.blocked_dates.includes(date))||calendar.one_off_windows.some((w)=>w.date===date)

// The orange dot in the month grid: a confirmed reservation starts on the date.
export const hasReservation=(spotId,date)=>getConfirmedReservations(spotId).some((r)=>localDate(r.starts_at)===date)

// A weekly schedule { mon..sun: {from,to} or null } as the list [{day,from,to}] the store takes (PUT .../availability/weekly).
export const windowsOf=(week)=>WEEK_KEYS.filter((key)=>week[key]).map((key)=>({day:key,...week[key]}))
