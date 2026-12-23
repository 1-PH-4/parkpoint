import { dayDiff, localDate } from "./formatDate";

const PERIOD_DAYS=14

// The last day for "Odstúpiť od zmluvy" (registration day + 14), or null once that day has passed.
// Counted in calendar days from noon UTC, so a clock change cannot move the date.
export function withdrawalDeadline(registeredAt,now){
    const end=new Date(Date.parse(localDate(registeredAt)+"T12:00:00Z")+PERIOD_DAYS*86400000).toISOString()
    return dayDiff(end,now)>=0?end:null
}
