import { APP_NOW } from "../../api/clock";
import { dayWord, formatTermLine } from "../booking/bookingFormat";
import { formatDateWithYear, formatTime, formatTimeRange, localDate, minutesOfDay, weekday } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { FREE_CANCEL_MS } from "../../lib/freeCancel";

// Small helpers of the Rezervácie screens. "Now" is APP_NOW everywhere, like the rest of the prototype.
export const NOW=APP_NOW

const ms=(iso)=>Date.parse(iso)

// In progress: paid, the start has passed and the end has not (a cancelled one is never in progress).
export const isInProgress=(b)=>b.status==="upcoming"&&ms(b.starts_at)<=ms(NOW)&&ms(NOW)<ms(b.ends_at)
export const isUpcoming=(b)=>b.status==="upcoming"&&ms(b.starts_at)>ms(NOW)

// "2026-12-14T08:00..." -> 14 and "pi"
export const dayNumber=(iso)=>+localDate(iso).slice(8)
export const weekdayShort=(iso)=>strings.dates.chartDays[weekday(iso)]

// "Zajtra" / "Piatok" (the word of the day, shown in ink) and "08:00 – 12:00"
export const dayLabel=(iso)=>dayWord(localDate(iso))
export const timeRange=formatTimeRange

// "Dnes 17:00 – 18:00" / "Streda 16. 12. 17:00 – 18:00"
export const termLine=(b)=>formatTermLine(localDate(b.starts_at),minutesOfDay(b.starts_at),minutesOfDay(b.ends_at)+(localDate(b.ends_at)>localDate(b.starts_at)?1440:0))

export const durationHours=(b)=>(ms(b.ends_at)-ms(b.starts_at))/3600000

// The three states of the reservation detail: "live" (3e), "upcoming" (14a), "completed" (14b). A cancelled one has no screen: null.
export function detailVariant(b){
    if(isInProgress(b)) return "live"
    if(b.status==="completed") return "completed"
    if(b.status==="upcoming") return "upcoming"
    return null
}

// The line of the Termín row: "Dnes 17:00 – 18:00" (live, upcoming) or "18. 11. 2026 17:00 – 18:00" (completed).
export const detailTerm=(b,variant)=>variant==="completed"?formatDateWithYear(b.starts_at)+" "+timeRange(b.starts_at,b.ends_at):termLine(b)

// Free cancellation ends 60 minutes before the start (design.md); from that moment it is no longer free, as on the server,
// which checks it again when it cancels.
export const freeCancelUntil=(b)=>formatTime(new Date(Date.parse(b.starts_at)-FREE_CANCEL_MS).toISOString())
export const canCancel=(b)=>Date.parse(NOW)<Date.parse(b.starts_at)-FREE_CANCEL_MS
