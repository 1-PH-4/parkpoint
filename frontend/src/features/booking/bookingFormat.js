import { APP_NOW } from "../../api/clock";
import { toTime } from "../../api/availability";
import { dayDiff, localIso } from "../../lib/formatDate";
import { strings } from "../../lib/strings";

const d=strings.dates

// "2026-12-14" -> "14. 12."
const shortDate=(date)=>+date.slice(8,10)+". "+ +date.slice(5,7)+"."
const weekdayIndex=(date)=>new Date(date+"T00:00:00Z").getUTCDay() // 0 = Sunday
const diff=(date)=>dayDiff(localIso(date,720),APP_NOW)

// "Dnes", "Zajtra", otherwise the weekday name ("Streda").
export function dayWord(date){
    const n=diff(date)
    if(n===0) return d.todayCap
    if(n===1) return d.tomorrowCap
    return d.dayNames[(weekdayIndex(date)+6)%7]
}

// "Dnes, 14. 12." (the date field)
export const formatTermDate=(date)=>dayWord(date)+", "+shortDate(date)

// "Dnes, pondelok 14. 12." / "Streda 16. 12." (subtitle of the start sheet)
export function formatSheetDate(date){
    const n=diff(date)
    return n===0||n===1
        ?dayWord(date)+", "+d.dayNamesLower[weekdayIndex(date)]+" "+shortDate(date)
        :dayWord(date)+" "+shortDate(date)
}

// "Dnes 17:00 – 18:00" / "Streda 16. 12. 17:00 – 18:00"
export function formatTermLine(date,from,to){
    const n=diff(date)
    const day=n===0||n===1?dayWord(date):dayWord(date)+" "+shortDate(date)
    return day+" "+toTime(from)+" – "+toTime(to)
}

export const formatWindow=(from,to)=>toTime(from)+" – "+toTime(to)

// 1 -> "1", 1.5 -> "1,5"
export const formatHours=(hours)=>hours.toLocaleString("sk-SK",{maximumFractionDigits:2})
