import { strings } from "./strings";
import { MIN_DURATION } from "./timeRules";

// An availability window is {from,to} as "HH:MM". A whole day is 00:00 to 00:00 (an end that is not later than the start means
// the next day). It is the only case where from and to may be equal.
export const ALL_DAY={from:"00:00",to:"00:00"}
export const isAllDay=({from,to})=>from===ALL_DAY.from&&to===ALL_DAY.to
export const windowText=(window)=>isAllDay(window)?strings.common.allDay:window.from+" – "+window.to

const minutes=(time)=>+time.slice(0,2)*60+ +time.slice(3,5)
// An owner window lasts at least 30 minutes; an end before the start continues into the next day.
export const isLongEnough=({from,to})=>isAllDay({from,to})||(minutes(to)-minutes(from)+1440)%1440>=MIN_DURATION

// "HH:MM" strings compare correctly as text: a time before `min` becomes `min`.
export const clampTime=(time,min)=>min&&time<min?min:time
