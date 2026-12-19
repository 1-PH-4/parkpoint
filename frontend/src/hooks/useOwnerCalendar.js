import { useSyncExternalStore } from "react";

import { getCalendar, getDayItems, hasBookableWindow, subscribeCalendar } from "../api/ownerCalendar";
import { getSchedule, subscribeSchedule } from "../api/ownerSchedule";

// The calendar of one spot. It reads the calendar store and the weekly schedule (a day's window comes from both),
// and hands back two small functions that answer for a date, so the screen holds no copy of the data.
export default function useOwnerCalendar(spotId){
    const calendar=useSyncExternalStore(subscribeCalendar,()=>getCalendar(spotId))
    const week=useSyncExternalStore(subscribeSchedule,()=>getSchedule(spotId))
    return{
        dayItems:(date)=>getDayItems(calendar,week,date),
        hasWindow:(date)=>hasBookableWindow(calendar,week,date),
    }
}
